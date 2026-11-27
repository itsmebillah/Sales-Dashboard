/**
 * Sales Report Automation v2.1 — Advanced Edition with Sales-Dashboard integration
 * Primary source: Sales-Dashboard (Hierarchy, Collection, Projection,
 * Lifting, Target vs Achievement, working-day forecast).
 * Multi-item POS cart, stock, returns, profit, smart mapping,
 * validation, email reports and backup for Google Sheets.
 * All labels and messages are in English.
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Sales')
    .addItem('Checkout Cart', 'checkoutCart')
    .addItem('Process Return', 'processReturn')
    .addSeparator()
    .addItem('Validate Data', 'validateData')
    .addItem('Refresh Reports', 'refreshReports')
    .addItem('Run Smart Mapping', 'runSmartMapping')
    .addSeparator()
    .addItem('Send Daily Report Now', 'sendDailyReport')
    .addItem('Send Low Stock Alert', 'sendLowStockAlert')
    .addSeparator()
    .addItem('Install Auto Reports', 'installTriggers')
    .addItem('Backup Workbook', 'backupWorkbook')
    .addSeparator()
    .addItem('Calculate Hierarchy KPIs', 'calculateHierarchyKPIs')
    .addItem('Working-Day Forecast', 'calculateWorkingDayForecast')
    .addItem('Collection and Projection Summary', 'calculateCollectionProjection')
    .addItem('Lifting Summary', 'calculateLiftingSummary')
    .addItem('Sync Attendance', 'syncAttendance')
    .addSeparator()
    .addToUi();
}

function getSheet(name) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet) throw new Error('Missing tab: ' + name);
  return sheet;
}

/** Read every label/value pair from Config_Mapping into an object. */
function getConfig() {
  var values = getSheet('Config_Mapping').getDataRange().getValues();
  var cfg = {};
  for (var i = 0; i < values.length; i++) {
    var label = String(values[i][0] || '').trim();
    if (label) cfg[label] = values[i][1];
  }
  return cfg;
}

function cfgText(cfg, label, fallback) {
  var v = cfg[label];
  return (v === undefined || v === null || v === '') ? fallback : String(v).trim();
}

function cfgNum(cfg, label, fallback) {
  var n = Number(cfg[label]);
  return isNaN(n) ? fallback : n;
}

/** Turn " $1,500 USD " into 1500. Returns NaN if no number is found. */
function cleanAmount(value) {
  if (typeof value === 'number') return value;
  if (value === null || value === undefined) return NaN;
  var text = String(value).trim();
  var bracketed = /^\(.*\)$/.test(text);
  text = text.replace(/[(),]/g, '').replace(/[^0-9.\-]/g, '');
  var num = Number(text);
  if (isNaN(num)) return NaN;
  return bracketed ? -Math.abs(num) : num;
}

/** Parse common date formats. Returns a Date or null. */
function parseDateFlexible(value) {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (typeof value === 'number' && value > 20000 && value < 80000) {
    return new Date(Math.round((value - 25569) * 86400 * 1000));
  }
  if (!value) return null;
  var text = String(value).trim();
  // DD/MM/YYYY or MM/DD/YYYY — new Date() cannot parse 27/11/2026, so
  // parse it by hand. The Date Format setting decides which comes first;
  // DD/MM/YYYY is the default.
  var m = text.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (m) {
    var year = Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3]);
    var first = Number(m[1]);
    var second = Number(m[2]);
    var monthFirst = false;
    try {
      var fmt = String(getConfig()['Date Format'] || '').toUpperCase();
      monthFirst = fmt.indexOf('MM/DD') === 0;
    } catch (e) { monthFirst = false; }
    if (monthFirst) return new Date(year, first - 1, second);
    return new Date(year, second - 1, first);
  }
  var d = new Date(text);
  return isNaN(d.getTime()) ? null : d;
}
/** Find a product row (1-based) in Products by name, ignoring case. */
function findProductRow(products, name) {
  var target = String(name || '').trim().toLowerCase();
  for (var i = 1; i < products.length; i++) {
    if (String(products[i][0] || '').trim().toLowerCase() === target) return i;
  }
  return -1;
}

function logInventory(product, change, reason, invoiceNo, stockAfter) {
  getSheet('Inventory_Log').appendRow(
    [new Date(), product, change, reason, invoiceNo, stockAfter]);
}

/** Next invoice number, e.g. INV-20261127-0001. */
function nextInvoiceNo() {
  var props = PropertiesService.getScriptProperties();
  var day = Utilities.formatDate(new Date(),
    Session.getScriptTimeZone(), 'yyyyMMdd');
  var key = 'INV_' + day;
  var seq = Number(props.getProperty(key) || 0) + 1;
  props.setProperty(key, String(seq));
  return 'INV-' + day + '-' + ('000' + seq).slice(-4);
}

/**
 * Checkout the POS_Entry cart: validate stock, write one Raw_Data
 * row per item under one invoice number, deduct stock, show receipt.
 */
function checkoutCart() {
  var ui = SpreadsheetApp.getUi();
  var cfg = getConfig();
  var pos = getSheet('POS_Entry');
  var raw = getSheet('Raw_Data');
  var prodSheet = getSheet('Products');
  var products = prodSheet.getDataRange().getValues();

  var cart = pos.getRange('A4:D13').getValues();
  var items = [];
  for (var i = 0; i < cart.length; i++) {
    var name = String(cart[i][0] || '').trim();
    if (!name) continue;
    items.push({ name: name, qty: Number(cart[i][1]) || 0,
      price: Number(cart[i][2]) || 0 });
  }
  if (items.length === 0) { ui.alert('The cart is empty. Add at least one product.'); return; }

  var allowOversell = cfgText(cfg, 'Allow Oversell (Yes / No)', 'No') === 'Yes';
  for (var j = 0; j < items.length; j++) {
    var it = items[j];
    if (it.qty <= 0) { ui.alert('Quantity must be above zero for: ' + it.name); return; }
    if (it.price <= 0) { ui.alert('Unit Price must be above zero for: ' + it.name); return; }
    var rowIdx = findProductRow(products, it.name);
    it.productRow = rowIdx;
    if (rowIdx === -1) { ui.alert('Unknown product: ' + it.name + '. Add it to the Products tab first.'); return; }
    it.stock = Number(products[rowIdx][5]) || 0;
    it.cost = Number(products[rowIdx][3]) || 0;
    it.category = String(products[rowIdx][4] || '');
    if (!allowOversell && it.qty > it.stock) {
      ui.alert('Not enough stock for ' + it.name + '. On hand: ' + it.stock + ', requested: ' + it.qty);
      return;
    }
  }

  var customer = String(pos.getRange('B15').getValue() || '').trim();
  var payment = String(pos.getRange('B16').getValue() || '').trim()
    || cfgText(cfg, 'Default Payment Method', 'Cash');
  var discountPct = Number(pos.getRange('B17').getValue()) || 0;
  var amountPaid = Number(pos.getRange('B18').getValue()) || 0;
  var notes = String(pos.getRange('B19').getValue() || '').trim();
  var taxRate = cfgNum(cfg, 'Tax Rate (%)', 0);
  var taxInPrice = cfgText(cfg, 'Tax Included in Price (Yes / No)', 'No') === 'Yes';

  var subtotal = 0;
  items.forEach(function (x) { subtotal += x.qty * x.price; });
  var discount = subtotal * discountPct / 100;
  var taxable = subtotal - discount;
  var tax = taxInPrice ? 0 : taxable * taxRate / 100;
  var total = taxable + tax;
  if (discount > subtotal) { ui.alert('Discount cannot be larger than the subtotal.'); return; }

  var invoiceNo = nextInvoiceNo();
  var now = new Date();
  items.forEach(function (x) {
    raw.appendRow([now, x.name, x.qty, x.price, x.qty * x.price,
      customer, payment, notes, invoiceNo, 'Sale', x.category,
      x.qty * x.cost, '']);
    if (x.productRow > 0) {
      var newStock = x.stock - x.qty;
      prodSheet.getRange(x.productRow + 1, 6).setValue(newStock);
      logInventory(x.name, -x.qty, 'Sale', invoiceNo, newStock);
    }
  });

  var change = amountPaid > 0 ? Math.max(0, amountPaid - total) : 0;
  var receipt = buildReceipt(cfg, invoiceNo, now, items, subtotal,
    discount, tax, total, payment, amountPaid, change);
  pos.getRange('A25').setValue(receipt);
  pos.getRange('A4:D13').clearContent();
  pos.getRange('B15:B19').clearContent();
  ui.alert('Sale saved.\n\n' + receipt);
}

function buildReceipt(cfg, invoiceNo, when, items, subtotal,
    discount, tax, total, payment, paid, change) {
  var biz = cfgText(cfg, 'Business Name', 'My Shop');
  var sym = cfgText(cfg, 'Currency Symbol', '');
  var taxName = cfgText(cfg, 'Tax Name', 'Tax');
  var lines = [biz, 'Invoice: ' + invoiceNo,
    'Date: ' + Utilities.formatDate(when, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), ''];
  items.forEach(function (x) {
    lines.push(x.name + ' x ' + x.qty + ' = ' + sym + (x.qty * x.price).toFixed(2));
  });
  lines.push('', 'Subtotal: ' + sym + subtotal.toFixed(2));
  if (discount > 0) lines.push('Discount: -' + sym + discount.toFixed(2));
  if (tax > 0) lines.push(taxName + ': ' + sym + tax.toFixed(2));
  lines.push('Total: ' + sym + total.toFixed(2), 'Payment: ' + payment);
  if (paid > 0) lines.push('Paid: ' + sym + paid.toFixed(2), 'Change: ' + sym + change.toFixed(2));
  return lines.join('\n');
}
/** Process a return against an existing invoice: restore stock, log it. */
function processReturn() {
  var ui = SpreadsheetApp.getUi();
  var ask = function (text) {
    var r = ui.prompt(text, ui.ButtonSet.OK_CANCEL);
    return r.getSelectedButton() === ui.Button.OK ? String(r.getResponseText()).trim() : null;
  };
  var invoiceNo = ask('Enter the Invoice No for this return:');
  if (!invoiceNo) return;
  var product = ask('Enter the product being returned:');
  if (!product) return;
  var qtyText = ask('Enter the quantity being returned:');
  var qty = Number(qtyText) || 0;
  if (qty <= 0) { ui.alert('Quantity must be above zero.'); return; }

  var raw = getSheet('Raw_Data');
  var data = raw.getDataRange().getValues();
  var sold = null, soldQty = 0, returnedQty = 0;
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][8]) === invoiceNo &&
        String(data[i][1]).toLowerCase() === product.toLowerCase()) {
      if (data[i][9] === 'Return') { returnedQty += Number(data[i][2]) || 0; }
      else { sold = data[i]; soldQty += Number(data[i][2]) || 0; }
    }
  }
  if (!sold) { ui.alert('That product was not found on invoice ' + invoiceNo + '.'); return; }
  if (qty > soldQty - returnedQty) {
    ui.alert('Returned quantity is more than the unsold remainder on that invoice.');
    return;
  }
  var amount = qty * (Number(sold[3]) || 0);
  raw.appendRow([new Date(), sold[1], qty, Number(sold[3]) || 0, amount,
    sold[5], sold[6], 'Return for ' + invoiceNo, invoiceNo, 'Return',
    sold[10], qty * 0, '']);

  var prodSheet = getSheet('Products');
  var products = prodSheet.getDataRange().getValues();
  var rowIdx = findProductRow(products, product);
  if (rowIdx > 0) {
    var newStock = (Number(products[rowIdx][5]) || 0) + qty;
    prodSheet.getRange(rowIdx + 1, 6).setValue(newStock);
    logInventory(product, qty, 'Return', invoiceNo, newStock);
  }
  ui.alert('Return recorded for ' + product + ' x ' + qty + '. Refund amount: ' + amount.toFixed(2));
}
var SYNONYMS = {
  Date: ['sale date','invoice date','bill date','order date','transaction date','day','date of sale'],
  Amount: ['total','sales value','grand total','revenue','sale amount','total amount','price total','net amount','payable'],
  Product: ['item','sku','product name','description','service','item name','particulars'],
  Quantity: ['qty','units','pcs','pieces','no. of items','count','quantity sold'],
  'Unit Price': ['price','rate','unit cost','price per unit','selling price','mrp'],
  Customer: ['dealer','party','client','buyer name','customer name','cust name','sold to'],
  'Payment Method': ['paid by','payment','method','payment type','pay mode','mode of payment'],
  Category: ['group','type','department','product group'],
  Notes: ['remark','remarks','comment','details','narration']
};

function normalizeHeader(h) {
  return String(h || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Guess which source header maps to each standard field. */
function guessMapping(headers) {
  var result = {};
  var normalized = headers.map(normalizeHeader);
  Object.keys(SYNONYMS).concat(['Date','Amount','Product','Quantity',
      'Unit Price','Customer','Payment Method','Category','Notes'])
    .forEach(function (field) {
      if (result[field]) return;
      var words = [field.toLowerCase()].concat(SYNONYMS[field] || []);
      for (var i = 0; i < normalized.length; i++) {
        if (words.indexOf(normalized[i]) !== -1) {
          result[field] = { header: headers[i], confidence: 'High' };
          return;
        }
      }
      for (var j = 0; j < normalized.length; j++) {
        for (var k = 0; k < words.length; k++) {
          if (normalized[j] && (normalized[j].indexOf(words[k]) !== -1 ||
              words[k].indexOf(normalized[j]) !== -1)) {
            result[field] = { header: headers[j], confidence: 'Medium' };
            return;
          }
        }
      }
    });
  return result;
}

/**
 * Read the header row of Raw_Data, guess the mapping, and show it.
 * In the standard template the headers already match, so this is
 * mainly a check for pasted layouts described in Part 5.
 */
function runSmartMapping() {
  var raw = getSheet('Raw_Data');
  var headers = raw.getRange(1, 1, 1, raw.getLastColumn()).getValues()[0];
  var mapping = guessMapping(headers);
  var lines = ['Smart mapping result:', ''];
  Object.keys(mapping).forEach(function (field) {
    lines.push(field + ' <- "' + mapping[field].header + '" (' + mapping[field].confidence + ')');
  });
  if (!mapping.Date || !mapping.Amount) {
    lines.push('', 'WARNING: Date or Amount could not be identified. ' +
      'No report should be built until both are named.');
  }
  SpreadsheetApp.getUi().alert(lines.join('\n'));
}
/** Validate all Raw_Data rows and rebuild Errors_Log (14 checks, Part 8). */
function validateData() {
  var raw = getSheet('Raw_Data');
  var log = getSheet('Errors_Log');
  var products = getSheet('Products').getDataRange().getValues();
  var productNames = {};
  for (var p = 1; p < products.length; p++) {
    productNames[String(products[p][0] || '').trim().toLowerCase()] = true;
  }
  var data = raw.getDataRange().getValues();
  var errors = [], seenRows = {}, seenInvoiceLines = {}, now = new Date();
  var today = new Date(); today.setHours(23, 59, 59, 999);

  if (log.getLastRow() > 1) {
    log.getRange(2, 1, log.getLastRow() - 1, 6).clearContent();
  }
  for (var i = 1; i < data.length; i++) {
    var row = data[i], rowNum = i + 1;
    if (row.every(function (c) { return c === '' || c === null; })) continue;
    var dateVal = row[0], product = String(row[1] || '').trim();
    var qty = row[2], amountVal = row[4], customer = String(row[5] || '').trim();
    var payment = String(row[6] || '').trim(), invoiceNo = String(row[8] || '').trim();
    var type = String(row[9] || 'Sale').trim();
    var parsedDate = parseDateFlexible(dateVal);
    var amountNum = cleanAmount(amountVal);
    var push = function (kind, fix) {
      errors.push([rowNum, dateVal, amountVal, kind, fix, now]);
    };
    var label = product.toLowerCase();
    if (label === 'total' || label === 'subtotal' || label === 'grand total') {
      push('Total Row', 'Remove it - totals are calculated for you'); continue;
    }
    if (!dateVal) push('Missing Date', 'Add the sale date');
    else if (!parsedDate) push('Date Not Readable', 'Re-enter as a date, e.g. 2026-11-27');
    else if (parsedDate > today) push('Future Date', 'Check the date - future sales are not counted');
    if (amountVal === '' || amountVal === null) {
      if (!(Number(qty) > 0 && Number(row[3]) > 0)) push('Amount Missing', 'Enter the amount');
    } else if (isNaN(amountNum)) {
      push('Amount Is Text', 'Keep numbers only, e.g. 1500 not "1500 USD"');
    } else if (type !== 'Return' && amountNum <= 0) {
      push('Zero or Negative Sale', 'Correct the amount, or record it as a Return');
    }
    if (qty !== '' && qty !== null && Number(qty) < 0) {
      push('Negative Quantity', 'Correct it, or use Process Return instead');
    }
    if (product && !productNames[product.toLowerCase()]) {
      push('Unknown Product', 'Add it to Products, or fix the spelling');
    }
    if (!payment) push('Missing Payment Method', 'Add Cash, Card, Mobile Payment, Due / Credit or Other');
    var key = String(dateVal) + '|' + product + '|' + customer + '|' + String(amountVal);
    if (seenRows[key]) push('Duplicate Row', 'Delete one copy if entered twice');
    else seenRows[key] = true;
    if (invoiceNo && product) {
      var ikey = invoiceNo + '|' + product.toLowerCase() + '|' + type;
      // One invoice may legitimately repeat a product once per cart line;
      // flag only exact repeats of date + amount as well.
      var ikeyFull = ikey + '|' + String(dateVal) + '|' + String(amountVal);
      if (seenInvoiceLines[ikeyFull]) push('Duplicate Invoice', 'Check for a double entry and delete the copy');
      else seenInvoiceLines[ikeyFull] = true;
    }
  }
  if (errors.length > 0) log.getRange(2, 1, errors.length, 6).setValues(errors);
  SpreadsheetApp.getUi().alert('Validation complete. Rows checked: ' +
    (data.length - 1) + '. Errors found: ' + errors.length + '.');
  return errors.length;
}

/** Reports are formula-driven, so refresh = validate + recalculate. */
function refreshReports() {
  validateData();
  SpreadsheetApp.flush();
}
/** Totals for a date range, from Raw_Data. Returns sales, returns, count. */
function totalsForRange(start, end) {
  var data = getSheet('Raw_Data').getDataRange().getValues();
  var sales = 0, returns = 0, count = 0;
  for (var i = 1; i < data.length; i++) {
    var d = parseDateFlexible(data[i][0]);
    if (!d || d < start || d > end) continue;
    var amt = cleanAmount(data[i][4]);
    if (isNaN(amt)) continue;
    if (String(data[i][9] || 'Sale') === 'Return') returns += amt;
    else { sales += amt; count++; }
  }
  return { sales: sales, returns: returns, count: count };
}

function monthRange(offset) {
  var start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
  start.setMonth(start.getMonth() + offset);
  var end = new Date(start); end.setMonth(end.getMonth() + 1); end.setDate(0);
  end.setHours(23, 59, 59, 999);
  return { start: start, end: end };
}

/** Email the daily summary to Report Email in Config_Mapping. */
function sendDailyReport() {
  var cfg = getConfig();
  var email = cfgText(cfg, 'Report Email', '');
  if (!email) { SpreadsheetApp.getUi().alert('Set Report Email in Config_Mapping first.'); return; }
  var sym = cfgText(cfg, 'Currency Symbol', '');
  var biz = cfgText(cfg, 'Business Name', 'My Shop');
  var todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  var todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
  var today = totalsForRange(todayStart, todayEnd);
  var m = monthRange(0), last = monthRange(-1);
  var thisMonth = totalsForRange(m.start, m.end);
  var lastMonth = totalsForRange(last.start, last.end);
  var growth = lastMonth.sales === 0 ? 0 :
    Math.round((thisMonth.sales - lastMonth.sales) / lastMonth.sales * 100);
  var body = [
    biz + ' - Daily Sales Report',
    '',
    'Sales today: ' + sym + today.sales.toFixed(2) + ' (' + today.count + ' sales)',
    'Returns today: ' + sym + today.returns.toFixed(2),
    'Sales this month: ' + sym + thisMonth.sales.toFixed(2),
    'Sales last month: ' + sym + lastMonth.sales.toFixed(2),
    'Growth vs last month: ' + growth + '%',
    '',
    'Open the Dashboard tab for products, customers, profit, targets and errors.'
  ].join('\n');
  MailApp.sendEmail(email, biz + ' - Daily Sales Report', body);
}

/** Email a summary of the last 7 days. Used by the Monday trigger. */
function sendWeeklyReport() {
  var cfg = getConfig();
  var email = cfgText(cfg, 'Report Email', '');
  if (!email) return;
  var sym = cfgText(cfg, 'Currency Symbol', '');
  var biz = cfgText(cfg, 'Business Name', 'My Shop');
  var end = new Date(); end.setHours(23, 59, 59, 999);
  var start = new Date(); start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  var week = totalsForRange(start, end);
  MailApp.sendEmail(email, biz + ' - Weekly Sales Report', [
    biz + ' - Weekly Sales Report (last 7 days)', '',
    'Sales: ' + sym + week.sales.toFixed(2) + ' (' + week.count + ' sales)',
    'Returns: ' + sym + week.returns.toFixed(2),
    'Average per day: ' + sym + (week.sales / 7).toFixed(2)
  ].join('\n'));
}

/** Email an alert listing every product at or below its reorder level. */
function sendLowStockAlert() {
  var cfg = getConfig();
  if (cfgText(cfg, 'Send Low Stock Alerts (Yes / No)', 'Yes') !== 'Yes') return;
  var email = cfgText(cfg, 'Report Email', '');
  var products = getSheet('Products').getDataRange().getValues();
  var low = [];
  for (var i = 1; i < products.length; i++) {
    var stock = Number(products[i][5]) || 0;
    var reorder = Number(products[i][6]) || 0;
    if (String(products[i][7]) !== 'No' && stock <= reorder) {
      low.push(products[i][0] + ' - on hand: ' + stock + ', reorder level: ' + reorder);
    }
  }
  if (low.length === 0) {
    SpreadsheetApp.getUi().alert('No products are at or below their reorder level.');
    return;
  }
  if (email) {
    MailApp.sendEmail(email, 'Low stock alert - ' + low.length + ' product(s)',
      'These products need reordering:\n\n' + low.join('\n'));
  }
  SpreadsheetApp.getUi().alert('Low stock:\n\n' + low.join('\n'));
}

/** Install the daily report and weekly backup triggers, once. */
function installTriggers() {
  var cfg = getConfig();
  var hour = 8;
  var timeText = cfgText(cfg, 'Daily Report Time', '08:00');
  var parsed = parseInt(timeText.split(':')[0], 10);
  if (!isNaN(parsed)) hour = parsed;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (['sendDailyReport', 'sendWeeklyReport', 'backupWorkbook'].indexOf(t.getHandlerFunction()) !== -1) {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('sendDailyReport').timeBased()
    .everyDays(1).atHour(hour).create();
  ScriptApp.newTrigger('backupWorkbook').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create();
  if (cfgText(cfg, 'Send Weekly Report (Yes / No)', 'Yes') === 'Yes') {
    ScriptApp.newTrigger('sendWeeklyReport').timeBased()
      .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(hour).create();
  }
  SpreadsheetApp.getUi().alert('Auto reports installed. Daily report at hour ' + hour + '.');
}

/** Save a dated copy of this workbook into the same Drive folder. */
function backupWorkbook() {
  var file = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId());
  var name = file.getName() + ' - Backup ' +
    Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var parents = file.getParents();
  if (parents.hasNext()) file.makeCopy(name, parents.next());
  else file.makeCopy(name);
}

/* ---------------------------------------------------------------------------
 * Sales-Dashboard integration (primary source)
 * Tabs: Sales Data Base Monthly (Raw_Data / Master_Dataset), Previous Month
 * Sales, Dealer lifting (Lifting), Monthly Projection (Collection),
 * Hierarchy tab (ASM/RSM/TSO/SR/Dealer), Attendance, Configuration, Holiday.
 * KPIs from KPI_DICTIONARY.md: Sales, Target, Achievement, Gap, Collection,
 * Projection, Lifting, Stock, Secondary, working-day forecast.
 * ------------------------------------------------------------------------ */

/** Read a value from the Configuration tab by Setting name. */
function getConfigurationValue(key, fallback) {
  try {
    var values = getSheet('Configuration').getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0] || '').trim() === key) return values[i][1];
    }
  } catch (e) { /* Configuration tab is optional */ }
  return fallback;
}

/** Aggregate Sales / Target / Achievement / Gap by TSO and SR. */
function calculateHierarchyKPIs() {
  var ui = SpreadsheetApp.getUi();
  var data;
  try { data = getSheet('Master_Dataset').getDataRange().getValues(); }
  catch (e) { data = getSheet('Raw_Data').getDataRange().getValues(); }
  var byTso = {}, bySr = {};
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    // Master_Dataset: TSO_Name col E (index 4), SR_Name col F (5), Sales col I (8), Target col J (9)
    // Raw_Data fallback: TSO_Name col Q (16), SR_Name col O (14), Amount col E (4)
    var isMaster = data[0] && String(data[0][0] || '') === 'Employee_ID';
    var tso = isMaster ? String(row[4] || '') : String(row[16] || '');
    var sr = isMaster ? String(row[5] || '') : String(row[14] || '');
    var sales = isMaster ? (Number(row[8]) || 0) : (cleanAmount(row[4]) || 0);
    var target = isMaster ? (Number(row[9]) || 0) : 0;
    if (!tso && !sr) continue;
    if (tso) {
      byTso[tso] = byTso[tso] || { sales: 0, target: 0 };
      byTso[tso].sales += sales; byTso[tso].target += target;
    }
    if (sr) {
      bySr[sr] = bySr[sr] || { sales: 0, target: 0 };
      bySr[sr].sales += sales; bySr[sr].target += target;
    }
  }
  var lines = ['Hierarchy KPIs — Sales, Target, Achievement %, Gap:', ''];
  Object.keys(byTso).sort().forEach(function (k) {
    var v = byTso[k];
    var ach = v.target ? Math.round(v.sales / v.target * 100) : 0;
    lines.push(k + ': Sales ' + v.sales.toFixed(2) + ', Target ' + v.target.toFixed(2) +
      ', Achievement ' + ach + '%, Gap ' + (v.target - v.sales).toFixed(2));
  });
  lines.push('', 'By SR:');
  Object.keys(bySr).sort().forEach(function (k) {
    var v = bySr[k];
    var ach = v.target ? Math.round(v.sales / v.target * 100) : 0;
    lines.push(k + ': Sales ' + v.sales.toFixed(2) + ', Target ' + v.target.toFixed(2) +
      ', Achievement ' + ach + '%');
  });
  ui.alert(lines.join('\n'));
  return { byTso: byTso, bySr: bySr };
}

/** Working-day forecast: MTD Sales / elapsed days x total days. */
function calculateWorkingDayForecast() {
  var ui = SpreadsheetApp.getUi();
  var totalDays = Number(getConfigurationValue('Working_Days_Total', 26)) || 26;
  var elapsedDays = Number(getConfigurationValue('Working_Days_Elapsed', 1)) || 1;
  var m = monthRange(0);
  var thisMonth = totalsForRange(m.start, m.end);
  var target = 0;
  try {
    var targets = getSheet('Targets').getDataRange().getValues();
    for (var i = 1; i < targets.length; i++) target += Number(targets[i][1]) || 0;
  } catch (e) { target = 0; }
  var avgDaily = thisMonth.sales / elapsedDays;
  var forecast = avgDaily * totalDays;
  var remainingDays = Math.max(totalDays - elapsedDays, 0);
  var requiredDaily = remainingDays > 0 ? Math.max(target - thisMonth.sales, 0) / remainingDays : 0;
  var forecastAch = target ? Math.round(forecast / target * 100) : 0;
  ui.alert([
    'Working-Day Forecast',
    '',
    'MTD Sales: ' + thisMonth.sales.toFixed(2),
    'Elapsed working days: ' + elapsedDays + ' of ' + totalDays,
    'Average daily sales: ' + avgDaily.toFixed(2),
    'Month-end run-rate forecast: ' + forecast.toFixed(2),
    'Target: ' + target.toFixed(2),
    'Forecast achievement: ' + forecastAch + '%',
    'Required daily sales for remaining ' + remainingDays + ' days: ' + requiredDaily.toFixed(2)
  ].join('\n'));
  return { forecast: forecast, avgDaily: avgDaily, requiredDaily: requiredDaily };
}

/** Collection and Projection summary from the Collection tab. */
function calculateCollectionProjection() {
  var ui = SpreadsheetApp.getUi();
  var data = getSheet('Collection').getDataRange().getValues();
  var collection = 0, projection = 0, collCount = 0, projCount = 0;
  for (var i = 1; i < data.length; i++) {
    var type = String(data[i][2] || '').trim();
    var amt = Number(data[i][7]) || 0;
    if (type === 'Collection') { collection += amt; collCount++; }
    if (type === 'Projection') { projection += amt; projCount++; }
  }
  var m = monthRange(0);
  var actual = totalsForRange(m.start, m.end).sales;
  var variance = actual - projection;
  var accuracy = actual ? Math.max(0, Math.round((1 - Math.abs(variance) / actual) * 100)) : 0;
  ui.alert([
    'Collection and Projection',
    '',
    'Collection amount: ' + collection.toFixed(2) + ' (' + collCount + ' transactions)',
    'Projection amount: ' + projection.toFixed(2) + ' (' + projCount + ' transactions)',
    'Actual sales this month: ' + actual.toFixed(2),
    'Actual vs Projection variance: ' + variance.toFixed(2),
    'Projection accuracy: ' + accuracy + '%',
    '',
    'Note: Collection-to-Sales is an operational proxy, not true outstanding.'
  ].join('\n'));
  return { collection: collection, projection: projection, variance: variance, accuracy: accuracy };
}

/** Lifting summary from the Lifting tab (Dealer lifting). */
function calculateLiftingSummary() {
  var ui = SpreadsheetApp.getUi();
  var data = getSheet('Lifting').getDataRange().getValues();
  var lifting = 0, stock = 0, secondary = 0, dealers = 0;
  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    lifting += Number(data[i][3]) || 0;
    stock += Number(data[i][4]) || 0;
    secondary += Number(data[i][5]) || 0;
    dealers++;
  }
  ui.alert([
    'Lifting Summary',
    '',
    'Dealers: ' + dealers,
    'MTD Lifting: ' + lifting.toFixed(2),
    'Dealer Stock: ' + stock.toFixed(2),
    'Secondary Sales: ' + secondary.toFixed(2),
    'Lifting-to-Sales is calculated only on a matched population.'
  ].join('\n'));
  return { lifting: lifting, stock: stock, secondary: secondary };
}

/** Join Attendance by SR_ID; compute Present / Absent days and Attendance %. */
function syncAttendance() {
  var ui = SpreadsheetApp.getUi();
  var data = getSheet('Attendance').getDataRange().getValues();
  var bySr = {};
  for (var i = 1; i < data.length; i++) {
    var srId = String(data[i][0] || '').trim();
    if (!srId) continue;
    var status = String(data[i][3] || '').trim();
    bySr[srId] = bySr[srId] || { name: String(data[i][1] || ''), present: 0, absent: 0, total: 0 };
    bySr[srId].total++;
    if (status === 'Present') bySr[srId].present++;
    if (status === 'Absent') bySr[srId].absent++;
  }
  var lines = ['Attendance summary (joined by SR_ID):', ''];
  Object.keys(bySr).sort().forEach(function (id) {
    var v = bySr[id];
    var pct = v.total ? Math.round(v.present / v.total * 100) : 0;
    lines.push(id + ' (' + v.name + '): Present ' + v.present + ', Absent ' + v.absent +
      ', Attendance ' + pct + '%');
  });
  if (lines.length === 2) lines.push('No attendance rows found.');
  ui.alert(lines.join('\n'));
  return bySr;
}

/* ------------------------------------------------------------------ */
/* Web Dashboard (v2.2) — serves the Dashboard.html web app.          */
/* Append this to Code.gs. Uses the existing helpers: getSheet,        */
/* getConfig, cfgText, cleanAmount, parseDateFlexible, totalsForRange, */
/* monthRange. Do NOT paste the Dashboard.html content into Code.gs —  */
/* it lives in its own file named Dashboard (Dashboard.html).          */
/* ------------------------------------------------------------------ */

/** Web app entry point: open the deployed URL to see the dashboard. */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Dashboard')
    .setTitle('Sales Report Automation — Dashboard')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Profit (sales minus cost) for Sale rows inside a date range. */
function profitForRange(start, end) {
  var data = getSheet('Raw_Data').getDataRange().getValues();
  var profit = 0, sales = 0;
  for (var i = 1; i < data.length; i++) {
    var d = parseDateFlexible(data[i][0]);
    if (!d || d < start || d > end) continue;
    if (String(data[i][9] || 'Sale') === 'Return') continue;
    var amt = cleanAmount(data[i][4]);
    var cst = cleanAmount(data[i][11]);
    if (isNaN(amt)) continue;
    sales += amt;
    profit += amt - (isNaN(cst) ? 0 : cst);
  }
  return { sales: sales, profit: profit };
}

/** "2026-11" may be stored as a Date by Sheets; format any value as YYYY-MM. */
function monthKeyOf(v) {
  if (v instanceof Date) {
    return v.getFullYear() + '-' + ('0' + (v.getMonth() + 1)).slice(-2);
  }
  var s = String(v || '').trim();
  return /^\d{4}-\d{2}/.test(s) ? s.slice(0, 7) : s;
}

/** All numbers the web dashboard needs, computed live from the sheet. */
function getDashboardData() {
  var cfg = getConfig();
  var sym = cfgText(cfg, 'Currency Symbol', '$');
  var biz = cfgText(cfg, 'Business Name', 'My Shop');
  var now = new Date();

  var todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  var todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);
  var today = totalsForRange(todayStart, todayEnd);
  var todayProfit = profitForRange(todayStart, todayEnd);

  var m = monthRange(0);
  var thisMonth = totalsForRange(m.start, m.end);
  var monthProfit = profitForRange(m.start, m.end);
  var margin = thisMonth.sales > 0
    ? Math.round(monthProfit.profit / thisMonth.sales * 1000) / 10 : 0;

  // Last 7 days, oldest first.
  var last7 = [];
  var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (var k = 6; k >= 0; k--) {
    var ds = new Date(now); ds.setDate(ds.getDate() - k); ds.setHours(0, 0, 0, 0);
    var de = new Date(ds); de.setHours(23, 59, 59, 999);
    var t = totalsForRange(ds, de);
    last7.push({ label: k === 0 ? 'Today' : dayNames[ds.getDay()], sales: Math.round(t.sales * 100) / 100 });
  }

  // Top products this month (by sales).
  var data = getSheet('Raw_Data').getDataRange().getValues();
  var byProduct = {};
  for (var i = 1; i < data.length; i++) {
    var d = parseDateFlexible(data[i][0]);
    if (!d || d < m.start || d > m.end) continue;
    if (String(data[i][9] || 'Sale') === 'Return') continue;
    var name = String(data[i][1] || 'Unknown');
    var amt = cleanAmount(data[i][4]);
    var cst = cleanAmount(data[i][11]);
    var qty = Number(data[i][2]) || 0;
    if (isNaN(amt)) continue;
    if (!byProduct[name]) byProduct[name] = { name: name, units: 0, sales: 0, profit: 0 };
    byProduct[name].units += qty;
    byProduct[name].sales += amt;
    byProduct[name].profit += amt - (isNaN(cst) ? 0 : cst);
  }
  var top = Object.keys(byProduct).map(function(key) { return byProduct[key]; });
  top.sort(function(a, b) { return b.sales - a.sales; });
  top = top.slice(0, 5).map(function(p) {
    return { name: p.name, units: p.units,
      sales: Math.round(p.sales * 100) / 100,
      profit: Math.round(p.profit * 100) / 100 };
  });

  // Low stock: stock on hand at or below the reorder level.
  var low = [];
  try {
    var prod = getSheet('Products').getDataRange().getValues();
    for (var j = 1; j < prod.length; j++) {
      var stock = Number(prod[j][5]);
      var reorder = Number(prod[j][6]);
      var active = String(prod[j][7] || 'Yes');
      if (prod[j][0] && active === 'Yes' && !isNaN(stock) && !isNaN(reorder) && stock <= reorder) {
        low.push({ name: String(prod[j][0]), stock: stock, reorder: reorder });
      }
    }
  } catch (e) { /* Products tab missing: no low-stock panel */ }

  // Target for the current month (Targets tab: Month, Target, Actual, %).
  // NOTE: a "2026-11" cell may be stored by Sheets as a Date, so compare
  // with a helper that formats Dates as YYYY-MM instead of String(cell).
  var monthKey = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2);
  var target = 0;
  try {
    var tg = getSheet('Targets').getDataRange().getValues();
    for (var t2 = 1; t2 < tg.length; t2++) {
      if (monthKeyOf(tg[t2][0]) === monthKey) { target = Number(tg[t2][1]) || 0; break; }
    }
  } catch (e) { /* Targets tab missing */ }
  var pct = target > 0 ? Math.round(thisMonth.sales / target * 1000) / 10 : 0;

  var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return {
    businessName: biz,
    currencySymbol: sym,
    todayLabel: days[now.getDay()] + ', ' + months[now.getMonth()] + ' ' + now.getDate() + ', ' + now.getFullYear(),
    today: { sales: Math.round(today.sales * 100) / 100, count: today.count,
      profit: Math.round(todayProfit.profit * 100) / 100 },
    month: { sales: Math.round(thisMonth.sales * 100) / 100, count: thisMonth.count,
      returns: Math.round(thisMonth.returns * 100) / 100,
      profit: Math.round(monthProfit.profit * 100) / 100, margin: margin },
    last7Days: last7,
    topProducts: top,
    lowStock: low,
    target: { month: monthKey, target: target, pct: pct }
  };
}
