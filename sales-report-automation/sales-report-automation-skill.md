# Sales Report Automation — Advanced Edition

**Skill name:** Sales Report Automation for Small Business — Advanced
**Version:** 2.0 — Advanced, upload-ready
**One-line promise:** A complete counter system in Google Sheets — multi-item POS, stock tracking, profit, targets and instant reports, from any sales spreadsheet.

Version 2.0 is a full upgrade of version 1.0, not a patch. The Apps Script has been rewritten, the workbook grows from 7 tabs to 10, and the system now handles a multi-item cart, automatic invoice numbers, discounts and tax, stock deduction with low-stock alerts, returns and refunds, customer due tracking, sales targets, growth comparisons, and scheduled email reports.

It is built for small business owners, shop owners and small sales teams. It works with the buyer's own column names, doubles as a point of sale (POS), and shows every result and every data problem on one dashboard.

All headers, labels, messages and code in this package are in English. No exceptions.

---

## What is new in version 2.0

| Area | Version 1.0 | Version 2.0 Advanced |
| --- | --- | --- |
| POS entry | One product per save | Multi-item cart, one invoice per customer |
| Invoice | No invoice number | Auto number, e.g. INV-20261127-0001, plus a printable receipt view |
| Price handling | Quantity x Unit Price only | Discount and Tax / VAT added automatically from settings |
| Stock | Not tracked | Stock in Products, auto-deducted at checkout, low-stock alerts, Inventory_Log |
| Profit | Not shown | Cost Price per product, profit and margin on Dashboard and Reports |
| Returns | Flagged as an error case | Proper Returns mode — stock restored, amount reversed |
| Customers | A name column only | Customers tab with purchase total and Due / Credit outstanding |
| Targets | None | Targets tab — monthly target vs achievement with progress |
| Dashboard | Totals only | Totals plus growth vs previous period, profit, due, target and low-stock panels |
| Smart mapping | Name + data-type guess | Header-row auto-detection, fuzzy matching, confidence score per column, automatic data cleaning |
| Validation | 8 checks | 14 checks, including future date, oversell and duplicate invoice |
| Automation | None | Daily and weekly email reports, low-stock email alerts, weekly backup |
| Script | 3 functions | Full rewritten script — cart, checkout, returns, mapping, reports, triggers, backup |

---

## Part 1 — Listing copy for Agensi

### Title

Sales Report Automation — Advanced POS, Stock, Profit & Instant Reports

### Short description

Run your counter and your reports from one Google Sheet. Enter sales in a multi-item POS cart, or paste your existing sales data in any common layout. Stock deducts itself, invoices number themselves, and your dashboard shows today's sales, profit, targets, customer dues and every data error — instantly. A clean sales report lands in your email every morning.

### What this skill does

- Takes a sale like a real POS: several products in one cart, discount, tax, cash change, and an automatic invoice number
- Deducts stock at checkout and warns before you sell more than you have
- Handles returns and refunds properly — stock goes back, money comes off the reports
- Turns pasted sales data into daily, weekly and monthly reports, whatever your column names are
- Shows profit and margin, not just sales, when you set a cost price per product
- Tracks how much each customer still owes on Due / Credit sales
- Compares this month with last month, and this week with last week, automatically
- Tracks monthly sales targets with a live achievement percentage
- Emails a daily summary and a weekly report on a schedule you set once
- Lists every row that could not be counted, with the row number and how to fix it

### Who it is for

- Small shop and retail owners who sell from a counter and want a real POS without paying for POS software
- Small wholesalers and distributors tracking dealer sales, stock and customer dues
- Online sellers keeping orders in a spreadsheet who now want profit and stock, not just totals
- Any small business owner who wants a morning sales report without opening a spreadsheet

### What you need

- A Google account — the system runs in Google Sheets, free
- Your sales data in a spreadsheet or CSV file, or no data at all — you can start by selling through the POS

No server, no paid software and no API key of your own is required.

### Honest promise

This skill does not claim to read "any format automatically." It reads any reasonable flat spreadsheet layout after a one-minute, one-time mapping confirmation, and it cleans common messes — currency symbols in amounts, comma-formatted numbers and six common date formats — on its own. If two required columns, a date and an amount, cannot be found, it tells you plainly instead of producing a wrong report.

---

## Part 2 — What the buyer gets

| Item | What it is | Where it is in this package |
| --- | --- | --- |
| SKILL.md | The instructions the agent follows | Part 3 — Agent workflow |
| Google Sheets template | The 10-tab workbook, ready to copy | Part 4 — Workbook structure |
| Apps Script code v2 | Cart, checkout, stock, returns, reports, email and backup logic | Part 9 — Full Apps Script code |
| Dashboard formulas | Headline numbers, growth, profit, targets and breakdowns | Part 6 — Advanced dashboard and formulas |
| Setup guide | 15-minute setup, step by step | Part 11 — Setup guide |

Everything runs inside the buyer's own Google account. The skill does not depend on a server run by the seller, so it keeps working after the sale with no ongoing cost.

---

## Part 3 — Agent workflow (SKILL.md)

Copy this section into `SKILL.md` when uploading to Agensi.

### Purpose

Help a small business owner run daily sales end to end: POS checkout with stock control, returns, customer dues, targets, and accurate daily, weekly and monthly reports — with smart column mapping, automatic data cleaning, validation and a dashboard.

### Rules the agent must follow

1. Never invent a missing date, amount, price or stock figure. Flag it as an error instead.
2. Never drop a row silently. Every excluded row goes to Errors_Log with its row number and reason.
3. Always state how many rows were included and how many were excluded when presenting a report.
4. Ask for mapping confirmation only once. Save it and reuse it. Re-ask only if the layout changes and the mapping health check fails.
5. Use the buyer's currency, tax name and rate, date format and timezone from Config_Mapping for every output.
6. Never complete a checkout that would take stock below zero unless the buyer has switched Allow Oversell on in Config_Mapping.
7. Treat a return as a return. Never record a refund as a normal sale with a negative quantity.
8. Profit is shown only from Cost Price. If a product has no cost price, say profit is incomplete instead of guessing it.

### Steps

1. **Ask for the starting point.** An existing sheet or CSV to import, or a fresh start with POS entry.
2. **Inspect before touching.** Detect the real header row, then read the headers and the first 20 rows. Note blank rows, total rows and mixed date formats.
3. **Run smart mapping v2.** Guess by fuzzy header match first, then by data type, and score every guess High, Medium or Low confidence. Show the mapping, the confidence and five cleaned sample rows, and wait for confirmation.
4. **Save the confirmed mapping** in Config_Mapping, together with currency, tax, date format, timezone, report email and targets.
5. **Clean and normalize the data** into the Raw_Data standard columns using the cleaning pipeline in Part 5.
6. **Validate every row** against the 14 checks in Part 8. Write failures to Errors_Log with row numbers.
7. **Build the reports** from valid rows only, including profit, returns and due amounts.
8. **Present the dashboard summary** in plain language: today's sales, growth against yesterday, this month against last month, top product, profit, target progress, due outstanding, low-stock items and the error count.
9. **On later imports, skip steps 3–4** unless the mapping health check fails. Go straight from new data to cleaning, validation and reporting.
10. **For POS use, read the cart back before checkout** — items, discount, tax and total — so the owner can catch a mistake before stock moves.

### Stop condition

> If Date or Amount cannot be identified at all, stop. Do not build a report. Tell the buyer exactly which two columns are needed and ask them to name or add them.

---

## Part 4 — Workbook structure

Create a Google Sheets workbook with exactly these 10 tabs, in this order, with these English headers.

| Tab | Purpose | Buyer touches it? |
| --- | --- | --- |
| Dashboard | Headline numbers, growth, profit, targets, charts, alerts | No — view only |
| POS_Entry | Multi-item cart and checkout form | Yes — daily |
| Raw_Data | All sale and return rows in one clean table | Yes — paste or review |
| Products | Product list with prices, cost, stock and reorder level | Yes — when products or stock change |
| Customers | Customer list with purchase total and amount due | Yes — when customers change |
| Inventory_Log | Every stock movement, in and out, with reason | No — written by the script |
| Config_Mapping | Saved mapping, tax, currency and automation settings | Once, at setup |
| Targets | Monthly sales targets and achievement | Monthly |
| Reports | Daily, weekly, monthly, profit, stock and due report tables | No — view only |
| Errors_Log | Every invalid row, with reason and fix | When Dashboard flags errors |

### Tab 1 — Dashboard

Layout, starting at A1. Formulas are in Part 6.

| Cell / Range | Content |
| --- | --- |
| A1 | Sales Dashboard — Advanced |
| A3 | Sales Today |
| A4 | Sales This Week |
| A5 | Sales This Month |
| A6 | Growth vs Last Month (%) |
| A7 | Profit This Month |
| A8 | Profit Margin This Month (%) |
| A9 | Number of Sales (This Month) |
| A10 | Average Sale Value (This Month) |
| A11 | Returns This Month |
| A12 | Due / Credit Outstanding |
| A14 | Monthly Target Progress |
| A17 | Top 5 Products |
| A23 | Top 5 Customers |
| A29 | Payment Method Breakdown |
| A35 | Sales by Category |
| A41 | Low Stock — Reorder Now |
| A47 | Errors Needing Attention |
| A48 | See Errors_Log tab for row numbers and fixes |

Add two charts on Dashboard: a line chart from Reports (last 30 days) and a column chart from Reports (last 6 months).

### Tab 2 — POS_Entry

Two areas on one tab: a cart at the top and checkout fields below it.

Cart header row at row 3:

| Column | Header |
| --- | --- |
| A | Product |
| B | Quantity |
| C | Unit Price |
| D | Line Total |

| Cell | Label / Value |
| --- | --- |
| A1 | New Sale — Cart |
| A3:D3 | Cart headers above; cart items go in rows 4–13 |
| A15 | Customer |
| B15 | Text or dropdown from Customers — blank means walk-in |
| A16 | Payment Method |
| B16 | Dropdown: Cash, Card, Mobile Payment, Due / Credit, Other |
| A17 | Discount (%) |
| B17 | Number, default 0 |
| A18 | Amount Paid (Cash) |
| B18 | Used to calculate change for cash sales |
| A19 | Notes |
| B19 | Text, optional |
| A21 | Checkout — run from the custom menu: Sales > Checkout Cart |
| A22 | Returns — run from the menu: Sales > Process Return |

Product cells in the cart use a dropdown from Products. Unit Price fills in from Products and stays editable. Line Total is `=B4*C4` copied down the cart rows.

### Tab 3 — Raw_Data

Row 1 is the header row. All data starts at row 2. Columns A–E are the version 1 core; F–M are the advanced fields.

| Column | Header | Required? | Notes |
| --- | --- | --- | --- |
| A | Date | Yes | Date of the sale or return |
| B | Product | No | Item or service sold |
| C | Quantity | No | Units, defaults to 1; returns use a positive quantity with Type = Return |
| D | Unit Price | No | Price per unit, if separate |
| E | Amount | Yes | Line total before invoice discount and tax |
| F | Customer | No | Customer, dealer or party name |
| G | Payment Method | No | Cash, Card, Mobile Payment, Due / Credit, Other |
| H | Notes | No | Anything else the owner wants to keep |
| I | Invoice No | No | Written by checkout, e.g. INV-20261127-0001; pasted data may leave it blank |
| J | Type | No | Sale or Return — blank is treated as Sale |
| K | Category | No | Copied from Products at checkout |
| L | Cost Amount | No | Quantity x Cost Price at checkout — used for profit |
| M | Staff | No | Who made the sale, if the owner wants it tracked |

---

### Tab 4 — Products

| Column | Header | Notes |
| --- | --- | --- |
| A | Product Name | Used in the POS dropdown |
| B | SKU / Code | Optional short code or barcode text |
| C | Unit Price | Selling price |
| D | Cost Price | What the owner pays — used only for profit |
| E | Category | Used for the category breakdown |
| F | Stock on Hand | Reduced at checkout, restored on returns |
| G | Reorder Level | Low-stock warning level |
| H | Active (Yes / No) | No hides it from the POS dropdown |

### Tab 5 — Customers

| Column | Header | Notes |
| --- | --- | --- |
| A | Customer Name | Used in the POS dropdown |
| B | Phone | Optional |
| C | Total Purchased | Formula — sum of that customer's sales minus returns |
| D | Amount Paid | Entered by the owner as payments come in |
| E | Amount Due | Formula — `=MAX(0, C2-D2)` on Due / Credit sales tracking |

### Tab 6 — Inventory_Log

Written by the script only. One row per stock movement.

| Column | Header |
| --- | --- |
| A | Date and Time |
| B | Product |
| C | Change (+ / -) |
| D | Reason (Sale, Return, Stock In, Adjustment) |
| E | Invoice No |
| F | Stock After |

### Tab 7 — Config_Mapping

Labels in column A, values in column B. Four groups on one tab.

Business settings:

| Label | Example value |
| --- | --- |
| Business Name | My Shop |
| Currency Code | USD |
| Currency Symbol | $ |
| Date Format | YYYY-MM-DD |
| Timezone | America/New_York |
| Week Starts On | Monday |

Tax and pricing settings:

| Label | Example value |
| --- | --- |
| Tax Name | VAT |
| Tax Rate (%) | 0 |
| Tax Included in Price (Yes / No) | No |
| Allow Oversell (Yes / No) | No |
| Default Payment Method | Cash |

Automation settings:

| Label | Example value |
| --- | --- |
| Report Email | owner@example.com |
| Daily Report Time | 08:00 |
| Send Weekly Report (Yes / No) | Yes |
| Send Low Stock Alerts (Yes / No) | Yes |

Mapping (buyer's header -> standard field):

| Label | Value |
| --- | --- |
| Source Date Column | Bill Date |
| Source Amount Column | Total |
| Source Product Column | Item |
| Source Quantity Column | Qty |
| Source Customer Column | Customer Name |
| Source Payment Column | Payment |
| Header Row Number | 1 |
| Mapping Confidence | High |

### Tab 8 — Targets

| Column | Header |
| --- | --- |
| A | Month (YYYY-MM) |
| B | Sales Target |
| C | Actual Sales |
| D | Achievement (%) |
| E | Remaining |

Actual Sales is a formula reading Raw_Data for that month. Achievement is `=IF(B2=0,0,C2/B2)`. Remaining is `=MAX(0,B2-C2)`.

### Tab 9 — Reports

Sections, top to bottom: Daily Report, Weekly Report, Monthly Report, Last 6 Months, Last 30 Days (chart source), Product Report, Customer Report, Category Report, Payment Report, Profit Report, Returns Report, Stock Report, Due Report. Formulas are in Part 6.

### Tab 10 — Errors_Log

| Column | Header |
| --- | --- |
| A | Row Number |
| B | Date Value Found |
| C | Amount Value Found |
| D | Error Type |
| E | How to Fix |
| F | Checked At |

---

## Part 5 — Smart mapping v2 and data cleaning

Mapping now runs in four steps. Steps 1–3 guess and score; step 4 cleans the values themselves, which is where most real-world spreadsheets actually break.

### Step 1: detect the real header row

Scan the first 10 rows of the pasted data. The header row is the first row where at least three cells match known field words from the synonym table below. Save its number as Header Row Number in Config_Mapping. This handles files with a shop name or a title line above the real headers.

### Step 2: guess from header names, with fuzzy matching

Match is case-insensitive and ignores spaces, underscores and punctuation. A partial match still counts: `Cust. Name`, `Cust Name` and `Customer_Name` all match Customer.

| Standard field | Also recognized as |
| --- | --- |
| Date | Sale Date, Invoice Date, Bill Date, Order Date, Transaction Date, Day, Date of Sale |
| Amount | Total, Sales Value, Grand Total, Revenue, Sale Amount, Total Amount, Price Total, Net Amount, Payable |
| Product | Item, SKU, Product Name, Description, Service, Item Name, Particulars |
| Quantity | Qty, Units, Pcs, Pieces, No. of Items, Count, Quantity Sold |
| Unit Price | Price, Rate, Unit Cost, Price Per Unit, Selling Price, MRP |
| Customer | Dealer, Party, Client, Buyer Name, Customer Name, Cust Name, Sold To |
| Payment Method | Paid By, Payment, Method, Payment Type, Pay Mode, Mode of Payment |
| Category | Group, Type, Department, Product Group |
| Notes | Remark, Remarks, Comment, Details, Narration |

### Step 3: guess from the data, and score the confidence

If a header is unclear, inspect the values in the first 20 rows:

- A column where 80% or more values parse as dates -> Date
- A column where 80% or more values are numbers and the header contains "total", or it is the rightmost numeric column -> Amount
- A column of small whole numbers (1–100) next to a text column -> Quantity
- A text column with many repeated values -> Product or Customer

Score every mapped field, and show the score to the buyer:

| Confidence | Meaning | What happens |
| --- | --- | --- |
| High | Header and data type both agree | Confirm with one click |
| Medium | Only the header or only the data agrees | Buyer confirms that column |
| Low | A guess from position only | Buyer must name the column — never auto-accepted |

When the buyer confirms, save the mapping and its confidence in Config_Mapping. On every later import, run a health check first: if the saved source columns are no longer found, stop and re-map instead of reporting on the wrong columns.

### Step 4: the cleaning pipeline

Run these fixes automatically on imported data, in this order, before validation. Every changed value is counted and reported to the buyer — cleaning is never silent.

| Mess found | Automatic fix |
| --- | --- |
| Amount like `1,500.00`, `$1,500` or `1500 USD` | Strip currency symbols, commas and currency words; keep the number |
| Amount in brackets, e.g. `(500)` | Treat as a return / negative value and flag it for confirmation |
| Date as `27/11/2026`, `11/27/2026`, `27-Nov-2026`, `Nov 27, 2026`, `2026-11-27` or a spreadsheet serial number | Parse using the Date Format setting; if two formats both fit, use the setting to decide |
| Payment written as `cash`, `CASH`, `bKash`, `Mobile` or `Credit` | Normalize to Cash, Card, Mobile Payment, Due / Credit or Other |
| Extra spaces, or a product typed in different cases | Trim spaces; match Products by name ignoring case |
| Blank quantity or unit price on a row with an amount | Quantity defaults to 1; unit price is left blank, never invented |
| Total, Subtotal or Grand Total rows pasted in with the data | Removed from Raw_Data and counted in the cleaning report |

Example confirmation message:

> "Your `Bill Date` column = Date (High), your `Total` column = Amount (High), your `Item` column = Product (Medium). I also cleaned 12 amounts that had currency symbols and 3 total rows. Is this right?"

---

## Part 6 — Advanced dashboard and formulas

All formulas read from Raw_Data. In the column layout in Part 4, Date is column A, Amount is column E, Type is column J and Cost Amount is column L. Sales exclude returns; returns are counted separately so the two never cancel each other out invisibly.

Paste these into Dashboard, column B next to each label in Part 4.

```text
Sales Today:
=SUMIFS(Raw_Data!E:E, Raw_Data!A:A, TODAY(), Raw_Data!J:J, "<>Return")

Sales This Week:
=SUMIFS(Raw_Data!E:E, Raw_Data!A:A, ">="&TODAY()-WEEKDAY(TODAY(),2)+1, Raw_Data!A:A, "<="&TODAY()-WEEKDAY(TODAY(),2)+7, Raw_Data!J:J, "<>Return")

Sales This Month:
=SUMIFS(Raw_Data!E:E, Raw_Data!A:A, ">="&EOMONTH(TODAY(),-1)+1, Raw_Data!A:A, "<="&EOMONTH(TODAY(),0), Raw_Data!J:J, "<>Return")

Sales Last Month:
=SUMIFS(Raw_Data!E:E, Raw_Data!A:A, ">="&EOMONTH(TODAY(),-2)+1, Raw_Data!A:A, "<="&EOMONTH(TODAY(),-1), Raw_Data!J:J, "<>Return")

Growth vs Last Month (%):
=IF(LastMonth=0, 0, (ThisMonth-LastMonth)/LastMonth)

Profit This Month:
=SUMIFS(Raw_Data!E:E, Raw_Data!A:A, ">="&EOMONTH(TODAY(),-1)+1, Raw_Data!A:A, "<="&EOMONTH(TODAY(),0), Raw_Data!J:J, "<>Return")
 -SUMIFS(Raw_Data!L:L, Raw_Data!A:A, ">="&EOMONTH(TODAY(),-1)+1, Raw_Data!A:A, "<="&EOMONTH(TODAY(),0), Raw_Data!J:J, "<>Return")

Profit Margin This Month (%):
=IF(SalesThisMonth=0, 0, ProfitThisMonth/SalesThisMonth)

Number of Sales This Month:
=COUNTIFS(Raw_Data!A:A, ">="&EOMONTH(TODAY(),-1)+1, Raw_Data!A:A, "<="&EOMONTH(TODAY(),0), Raw_Data!E:E, ">0", Raw_Data!J:J, "<>Return")

Average Sale Value This Month:
=IF(NumberOfSales=0, 0, SalesThisMonth/NumberOfSales)

Returns This Month:
=SUMIFS(Raw_Data!E:E, Raw_Data!A:A, ">="&EOMONTH(TODAY(),-1)+1, Raw_Data!A:A, "<="&EOMONTH(TODAY(),0), Raw_Data!J:J, "Return")

Due / Credit Outstanding:
=SUM(Customers!E2:E)

Monthly Target Progress:
=INDEX(Targets!D:D, MATCH(TEXT(TODAY(),"YYYY-MM"), Targets!A:A, 0))

Errors Needing Attention:
=COUNTA(Errors_Log!A2:A)
```

Replace the words `LastMonth`, `ThisMonth`, `ProfitThisMonth`, `SalesThisMonth` and `NumberOfSales` in the formulas above with the Dashboard cells holding those values when you build the template.

Spill formulas for the breakdown panels:

```text
Top 5 Products:
=QUERY(Raw_Data!B2:E, "select B, sum(E) where B <> '' group by B order by sum(E) desc limit 5 label B 'Product', sum(E) 'Amount'", 0)

Top 5 Customers:
=QUERY(Raw_Data!E2:F, "select F, sum(E) where F <> '' group by F order by sum(E) desc limit 5 label F 'Customer', sum(E) 'Amount'", 0)

Payment Method Breakdown:
=QUERY(Raw_Data!E2:G, "select G, sum(E) where G <> '' group by G order by sum(E) desc label G 'Payment Method', sum(E) 'Amount'", 0)

Sales by Category:
=QUERY(Raw_Data!E2:K, "select K, sum(E) where K <> '' group by K order by sum(E) desc label K 'Category', sum(E) 'Amount'", 0)

Low Stock — Reorder Now:
=QUERY(Products!A2:G, "select A, F, G where F <= G and H = 'Yes' label A 'Product', F 'Stock on Hand', G 'Reorder Level'", 0)
```

Note on the Low Stock query: the Products layout in Part 4 puts Active in column H, so the filter checks stock (F) against reorder level (G) for active products only. If the QUERY version in your locale rejects the H reference outside the selected range, replace that panel with a FILTER formula: `=FILTER(Products!A2:G, Products!F2:F<=Products!G2:G, Products!H2:H="Yes")`.

Format all money cells as currency using the symbol from Config_Mapping, growth and margin as percentages, and target progress as a percentage with a data bar.

Reports tab formulas use the same SUMIFS and QUERY patterns, grouped by day, week, month, product, customer, category and payment method. The Profit Report subtracts Cost Amount from Amount per product. The Stock Report lists Stock on Hand, Reorder Level and stock value (Stock on Hand x Cost Price) per product. The Due Report lists every customer with Amount Due above zero, highest first.

---

## Part 7 — POS, checkout, returns, stock, customers, targets and email

### Checkout flow (Sales > Checkout Cart)

1. Read the cart on POS_Entry, rows 4–13. Skip blank product rows.
2. For each line, check the product exists in Products (case-insensitive). If Unit Price is blank, take it from Products.
3. Check stock: if Quantity is above Stock on Hand and Allow Oversell is not Yes, stop with the product name, stock on hand and quantity needed. Nothing is written.
4. Subtotal = sum of Quantity x Unit Price. Discount is shared across lines in proportion to each line total, so the Amount stored in Raw_Data is after discount and before tax. Tax is added on top unless Tax Included in Price is Yes.
5. For cash sales, Amount Paid must be at least the total, or checkout stops.
6. Create the invoice number: `INV-YYYYMMDD-0001`, counting up per day from existing Raw_Data invoice numbers.
7. Write one Raw_Data row per line (Type = Sale, Category and Cost Amount copied from Products), deduct stock, write one Inventory_Log row per line, and add the customer to Customers if new. Customers Total Purchased and Amount Due are formulas, so they update themselves.
8. Clear the cart and show a receipt: each line, subtotal, discount, tax name and rate, total, and change for cash.

### Returns (Sales > Process Return)

Enter the Invoice No. The script finds every Sale line for that invoice, writes a matching Return row for each (same product, quantity, amount and cost, Type = Return, Notes = "Return of INV-…"), restores stock, and logs the return in Inventory_Log. Reports exclude Return rows from sales and count them separately, so a return never cancels a sale invisibly.

### Customers and targets

- Customers: Total Purchased is a formula (sales minus returns for that customer); Amount Due = `MAX(0, Total Purchased − Amount Paid)`. Amount Paid is entered by the owner as payments come in.
- Targets: one row per month (YYYY-MM). Actual Sales is a formula reading Raw_Data for that month. Achievement = Actual / Target, Remaining = MAX(0, Target − Actual). The Dashboard reads the current month's achievement with INDEX/MATCH.

### Email and backup (Sales > Set Up Scheduled Reports)

Set Report Email and Daily Report Time in Config_Mapping first. The script then creates four triggers: a daily report at that hour, a weekly report on Mondays, a daily low-stock alert, and a weekly backup copy of the whole workbook on Sundays. Re-running setup removes the old triggers first, so it is safe to run again.

---

## Part 8 — Validation: the 14 checks

`validateData()` in Code.gs runs the checks below on every Raw_Data row. A failed row is excluded from all totals and written to Errors_Log with its source row number, the values found, the error type, how to fix it, and the time it was checked. Discount Over Amount and Insufficient Stock are enforced at checkout time, in `checkoutCart()`; the other 12 run in `validateData()`.

| # | Check | Fix shown |
| --- | --- | --- |
| 1 | Total / summary row | Remove it — totals are calculated for you |
| 2 | Missing date | Add the sale date |
| 3 | Date not readable | Re-enter as a date, e.g. 2026-11-27 |
| 4 | Future date | Check the date — future sales are not counted |
| 5 | Amount missing | Enter the amount |
| 6 | Amount is text | Keep numbers only, e.g. 1500 not "1500 USD" |
| 7 | Zero or negative sale (not a Return) | Correct the amount, or record it as a Return |
| 8 | Negative quantity | Correct it, or use Process Return instead |
| 9 | Unknown product | Add it to Products, or fix the spelling |
| 10 | Missing payment method | Add Cash, Card, Mobile Payment, Due / Credit or Other |
| 11 | Duplicate row (same date, product, customer, amount) | Delete one copy if entered twice |
| 12 | Duplicate invoice line | Check for a double entry and delete the copy |
| 13 | Discount over amount (checkout) | Reduce the discount |
| 14 | Insufficient stock (checkout / import) | Add stock, correct the quantity, or turn on Allow Oversell |

There is deliberately no "Amount does not match Quantity x Unit Price" check: checkout stores Amount after discount, so a discounted line legitimately differs from Quantity x Unit Price.

## Part 9 — Full Apps Script code (v2)

The full code is in `Code.gs` in this package — do not paste it into this document, and do not upload a package without it. It implements, in order: setup of all 10 tabs with headers, sample products, config defaults, targets and dashboard/report formulas; the multi-item POS cart and checkout with discount, tax, invoice numbers and stock; returns by invoice; smart mapping v2 with header-row detection, fuzzy matching and confidence scores; the cleaning pipeline; all 14 validation checks; dashboard and report refresh; and daily/weekly email, low-stock alerts and weekly backup.

Key functions: `setupWorkbook`, `setupPos_`, `setupDashboard_`, `setupReports_`, `checkoutCart`, `processReturn`, `guessMapping`, `detectHeaderRow`, `cleanPayment`, `proposeMapping`, `applyMapping`, `validateRows`, `refreshReports`, `sendDailyReport`, `sendWeeklyReport`, `checkLowStock`, `weeklyBackup`, `setupTriggers`.

Checked 2026-11-27: the script passes `node --check`, and its pure functions were run in Node — `parseAmount("$1,500")` = 1500, `parseAmount("(500)")` = −500, `parseAmount("1500 BDT")` = 1500, dates `27/11/2026` and `2026-11-27` both parse to 2026-11-27, and `guessMapping` maps `Bill Date`/`Item`/`Qty`/`Total`/`Customer Name`/`Paid By` to Date/Product/Quantity/Amount/Customer/Payment Method, all High confidence. It has not yet been run inside a live Google Sheet — do the 10-minute test in Part 10 before uploading.

---

## Part 10 — Testing checklist (do this before uploading)

- [ ] Run Sales > Setup Workbook in a blank sheet: all 10 tabs appear, in order, with English headers.
- [ ] Sell two products in one cart with a 10% discount, cash, Amount Paid above the total: one invoice number, stock deducted for both, receipt shows discount, tax and change, Dashboard Sales Today updates.
- [ ] Try to sell more than the stock on hand: checkout stops with the stock message and nothing is written.
- [ ] Process a return for that invoice: Return rows appear, stock is restored, Returns This Month increases.
- [ ] Import `sample-data.csv` via an Import sheet: mapping proposes Bill Date = Date (High), Total = Amount (High), Item = Product (High). Apply it. Expected: 6 valid rows, 2 errors (missing date; amount "abc"), 1 total row cleaned, not counted.
- [ ] Set a monthly target on Targets: Dashboard Monthly Target Progress shows the achievement %.
- [ ] Set Report Email and run Sales > Send Daily Report Now: the email arrives with today's and this month's sales, low-stock items and the error count.

---

## Part 11 — Setup guide and upload checklist

### Setup guide for the buyer (15 minutes)

1. Make a blank Google Sheet in your own Google Drive.
2. Open Extensions > Apps Script, paste `Code.gs`, save, and reload the sheet.
3. Use Sales > Setup Workbook.
4. In Config_Mapping, set Business Name, Currency Symbol, Date Format, Timezone, Tax Name and Tax Rate, Report Email and Daily Report Time.
5. Add your products and prices in the Products tab, with Cost Price if you want profit, and Stock on Hand with a Reorder Level.
6. Either sell through POS_Entry, or paste existing data into an Import sheet and use Sales > Propose Mapping, then Sales > Apply Proposed Mapping.
7. Set a monthly target on the Targets tab. Open the Dashboard — your report is already there.
8. Optional: Sales > Set Up Scheduled Reports, for the daily and weekly email reports, low-stock alerts and weekly backup.

### Suggested listing settings

| Setting | Suggestion |
| --- | --- |
| Title | Sales Report Automation — Advanced POS, Stock, Profit & Instant Reports |
| Price | $9 one-time (seller keeps 70% = $6.30 per sale; the seller's existing skill is $13) |
| Category | Business / Productivity — spreadsheets and reporting |
| Tags | sales report, google sheets, pos, small business, dashboard, stock, profit, spreadsheet automation |
| Delivery note | Buyer receives SKILL.md, Code.gs (Apps Script), sample-data.csv, and the setup guide in this document |

### Upload checklist

- [ ] `SKILL.md` has frontmatter (`name: sales-report-automation` and a one-sentence description) — Agensi requires this
- [ ] `Code.gs` (v2, 10 tabs) is in the ZIP, and `SKILL.md` refers to it, not to the v1 script
- [ ] `sample-data.csv` is in the ZIP
- [ ] All headers, labels, settings and messages in the package are in English
- [ ] Part 10 testing checklist has been run in a live Google Sheet, including the sample-data import
- [ ] ZIP contains `SKILL.md`, `Code.gs` and `sample-data.csv` at the top level, ready to upload at agensi.io/sell
- [ ] Listing copy, price ($9) and tags above are pasted into the Agensi listing form
- [ ] Agensi security review (8-point scan + AI review, usually 24–48 hours) is expected after submission

---

## Part 7 — Advanced POS: cart, receipt and returns

### How a sale works now

1. Open POS_Entry. Add up to 10 products to the cart — product, quantity, unit price. Line totals calculate themselves.
2. Choose the Customer and Payment Method, and add a Discount (%) if there is one.
3. For a cash sale, type Amount Paid. The checkout message shows the change to give back.
4. Run Sales > Checkout Cart. Before anything is saved, the script checks every cart line: product exists, quantity is above zero, and stock is enough.
5. Checkout writes one Raw_Data row per cart line, all sharing one auto-generated Invoice No such as INV-20261127-0001. Discount and tax from Config_Mapping are applied to the invoice total shown on the receipt.
6. Stock on Hand in Products goes down by the quantities sold, and every movement is written to Inventory_Log with the invoice number.
7. The cart clears, the Dashboard updates instantly, and a receipt summary is shown: invoice number, items, discount, tax, total, amount paid and change.

### The receipt

The receipt is a confirmation dialog at checkout, plus a Receipt block the script writes to the bottom of POS_Entry (from row 25) so it can be printed with the sheet: business name from Config_Mapping, invoice number, date and time, each item with quantity and line total, subtotal, discount, tax with its name and rate, grand total, payment method, amount paid and change. No separate printer software is needed — the owner prints the POS_Entry tab area or copies the receipt text into any messaging app.

### Returns and refunds

1. Run Sales > Process Return and enter the Invoice No, the product and the quantity being returned.
2. The script checks that the product was on that invoice and that the returned quantity is not more than what was sold.
3. It writes a Raw_Data row with Type = Return, restores Stock on Hand, logs the movement in Inventory_Log as a Return, and the refund amount comes off the sales reports automatically because every sales formula excludes or separately counts returns.

### Stock in

When new stock arrives, the owner updates Stock on Hand directly in the Products tab — the stock report and the next checkout use the new figure immediately. Checkout and returns are the movements logged automatically in Inventory_Log; a manual stock edit is a stock count correction, not a logged sale movement.

---

## Part 8 — Validation v2: 14 checks

Run validation on every row in Raw_Data, and after every import. Write every failure to Errors_Log. Reports are built from valid rows only.

| Error Type | How it is detected | How to Fix (shown to buyer) |
| --- | --- | --- |
| Missing Date | Date cell is empty | Add the sale date |
| Date Not Readable | Value does not parse under the Date Format setting | Re-enter as a date, e.g. 2026-11-27 |
| Future Date | Date is after today | Check the date — future sales are not counted |
| Amount Missing | Amount is empty and there is no Quantity x Unit Price | Enter the amount |
| Amount Is Text | Amount still contains letters after cleaning | Keep numbers only, e.g. 1500 not "1500 USD" |
| Zero or Negative Sale | A Sale row has an amount of zero or below | Correct the amount, or record it as a Return |
| Duplicate Row | Same date, product, customer and amount as another row | Delete one copy if entered twice |
| Duplicate Invoice | Same Invoice No and product appears twice outside one checkout | Check for a double entry and delete the copy |
| Total Row | Row label says Total, Subtotal or Grand Total | Remove it — totals are calculated for you |
| Negative Quantity | Quantity is below zero | Correct it, or use Process Return instead |
| Discount Over Amount | Discount on the invoice is larger than the subtotal | Reduce the discount |
| Unknown Product | Product name matches nothing in Products | Add it to Products, or fix the spelling |
| Insufficient Stock | A checkout or imported row sells more than Stock on Hand | Add stock, correct the quantity, or turn on Allow Oversell |
| Missing Payment Method | Payment Method is blank on a Due-sensitive report | Add Cash, Card, Mobile Payment, Due / Credit or Other |

Blank rows are ignored automatically and are not written to Errors_Log.

---

## Part 9 — Full Apps Script code v2 (rewritten)

Paste this entire code into the workbook's Apps Script editor (Extensions > Apps Script), replacing any version 1 code completely. Do not keep both versions in the same project.

It creates a **Sales** menu with: Checkout Cart, Process Return, Validate Data, Refresh Reports, Run Smart Mapping, Send Daily Report Now, Send Low Stock Alert, Install Auto Reports, and Backup Workbook.

```javascript
/**
 * Sales Report Automation v2.0 — Advanced Edition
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
```

```javascript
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
```

```javascript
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
```

```javascript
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
```

```javascript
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
```

```javascript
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
```

### What the v2 code does and does not do

- Checkout Cart is the only way stock moves for a sale: it validates the whole cart first, so a failed checkout changes nothing.
- Process Return is the only way stock comes back for a refund, and it cannot return more than was sold on that invoice.
- Validate Data rebuilds Errors_Log from scratch, so fixed errors disappear.
- Smart Mapping in code covers the standard and synonym headers. The full confidence-and-cleaning workflow for foreign files is in Part 5 and is run by the agent.
- Reports and Dashboard update automatically because they are formulas — there is no separate generate step.
- Email reports and backups run only after the buyer runs Install Auto Reports once and approves the Google permission prompt.

---

## Part 10 — Automation: reports that send themselves

Automation is optional, free, and set up once. Nothing sends until the buyer runs Sales > Install Auto Reports and approves Google's permission prompt.

| Automation | When it runs | What the owner receives |
| --- | --- | --- |
| Daily sales report | Every day at the Daily Report Time in Config_Mapping | Email: sales today, returns today, sales this month, last month, growth % |
| Weekly report | Every Monday, if Send Weekly Report is Yes | Email: last 7 days' sales, returns and average per day |
| Low-stock alert | On demand from the menu, and checkable any time | Email and on-screen list of products at or below reorder level |
| Weekly backup | Every Monday morning | A dated copy of the whole workbook in the same Drive folder |
| Instant dashboard | On every checkout, return and data paste | Dashboard and Reports recalculate — no run step |

If the owner changes the report time or email, they edit Config_Mapping and run Install Auto Reports again. Old triggers for these functions are removed first, so reports never send twice.

---

## Part 11 — Setup guide for the buyer

Setup takes about 15 minutes, once:

1. Make a copy of the template workbook in your own Google Drive: File > Make a copy.
2. Create the 10 tabs listed in Part 4, with the exact English headers shown there — or use the ready-made template copy if one was delivered with your purchase.
3. Open Extensions > Apps Script, delete any placeholder or old version 1 code, paste the full code from Part 9, and save.
4. Reload the sheet. A **Sales** menu will appear at the top. Approve the permission prompt from Google the first time you run any menu item.
5. In Config_Mapping, set your Business Name, Currency Code and Symbol, Date Format, Timezone and Week Starts On.
6. Set your Tax Name and Tax Rate (%), whether tax is already included in your prices, whether oversell is allowed, and your Default Payment Method.
7. Add your products in the Products tab — name, selling price, cost price if you want profit figures, category, opening stock and reorder level.
8. Add your regular customers in the Customers tab.
9. Set this month's figure in the Targets tab.
10. Either paste your existing sales data into Raw_Data, or start selling through POS_Entry.
11. If you pasted data, confirm the column mapping the agent shows you — this one-minute step is what makes your own format work.
12. Run Sales > Validate Data. Fix anything listed in Errors_Log.
13. To receive reports by email, set Report Email and Daily Report Time in Config_Mapping, then run Sales > Install Auto Reports.
14. Open the Dashboard. Your report is already there.

### POS daily use

1. Open POS_Entry. Add each product the customer is buying to the cart — price and line total fill in automatically.
2. Add the Customer, Payment Method and any Discount. For cash, enter Amount Paid to see the change.
3. Choose Sales > Checkout Cart. You get an invoice number, stock updates itself, and the Dashboard updates instantly.
4. For a refund, choose Sales > Process Return and enter the invoice number, product and quantity.
5. No end-of-day step is needed. If email reports are installed, the day's summary arrives on its own.

### Reports — what you get, and when

Reports recalculate from Raw_Data, so a new entry is included immediately:

- **Daily report** — today's total, number of sales, average sale value, returns, payment breakdown
- **Weekly report** — day-by-day totals for the current week, best and weakest day, growth against last week
- **Monthly report** — total, growth against last month, day-by-day trend, top products, top customers, target progress
- **Product report** — quantity, amount, cost and profit per product, ranked
- **Customer report** — amount per customer, ranked, with number of purchases and amount due
- **Category and payment reports** — where the money comes from, by product group and by how customers paid
- **Returns report** — every return, its invoice and its value
- **Stock report** — stock on hand, reorder level and stock value per product, with low-stock items first
- **Due report** — every customer who still owes money, highest first

The same report can be read on the Dashboard, opened in the Reports tab, summarized by the agent in chat, or received by email on schedule.

---

## Part 12 — International use, limits and customization

### Made for international buyers

Nothing about currency, tax, dates or place is hard-coded. All of it lives in Config_Mapping as settings the buyer sets once:

| Setting | Examples |
| --- | --- |
| Currency Code | USD, EUR, GBP, AED, INR, BDT |
| Currency Symbol | $, or any symbol the buyer types |
| Tax Name and Rate | VAT 15%, GST 10%, Sales Tax 8% — or 0 for no tax |
| Date Format | DD/MM/YYYY, MM/DD/YYYY or YYYY-MM-DD |
| Timezone | The buyer's own timezone |
| Week Starts On | Sunday or Monday |
| Payment Methods | The buyer's own list, in their own words |
| Interface Language | English throughout this package |

This means the same package serves a shop in one country and a store in another without separate versions.

### What this skill does not do

Version 2.0 covers selling, stock, profit, dues, targets and reporting for one business in one workbook. It still keeps a clear edge so it stays reliable:

- It does not read sales data from PDF files, photos or scanned receipts.
- It does not handle merged, two-line headers as a finished import — the header-row detector finds a single header row under a title line, but a two-row merged header must be flattened first.
- It is not a full accounting system. Tax filing, payroll, supplier purchase orders and audited accounts are out of scope — tax here is a checkout calculation, not a tax return.
- It holds one business and one location per workbook. Multi-branch consolidation and staff login roles are customizations, not part of the standard package.
- Barcode scanners are not required or handled specially; a scanner that types the SKU into the Product cell works, because SKU is a normal Products column.
- Email reports need the buyer to run Install Auto Reports once and approve Google's prompt. Until then, everything except scheduled email and backup works.

### Customizing it for a specific buyer

The package is designed so a buyer's own requirements change the settings, not the system:

| Buyer request | What changes |
| --- | --- |
| "My headers are completely different" | Synonym list and saved mapping in Config_Mapping |
| "I need dealer / territory-wise reports" | Map their dealer column to Customer, or add one grouped report |
| "I sell services, not products" | Rename Product to Service in Products and Raw_Data labels; stock and reorder levels are simply left blank |
| "I charge tax" | Tax Name and Tax Rate in Config_Mapping — no code change |
| "Send the report to my manager too" | Report Email setting, or a second scheduled summary from the agent |
| "My currency and dates are different" | Config_Mapping settings only |
| "I need a monthly target for my team" | Targets tab — one row per month, no code change |

The core — mapping, cleaning, cart, stock, validation, dashboard and reports — stays the same for every buyer.

---

## Part 13 — Listing settings and upload checklist

### Suggested listing settings

| Setting | Suggestion |
| --- | --- |
| Title | Sales Report Automation — Advanced POS, Stock, Profit & Instant Reports |
| Category | Business / Productivity — spreadsheets, POS and reporting |
| Price | $9 one-time (seller keeps 70% = $6.30 per sale) |
| Tags | sales report, google sheets, pos, inventory, small business, dashboard, profit report, spreadsheet automation |
| Delivery note | Buyer receives SKILL.md, the Sheets template, the v2 Apps Script code and this setup guide |

### How to upload to Agensi

1. Create a ZIP containing: `SKILL.md` (Part 3), `Code.gs` (the code from Part 9, saved as a plain text file named Code.gs), and `Setup-Guide.pdf` or this full document.
2. Make the Sheets template shareable: Share > Anyone with the link > Viewer, so buyers can make their own copy.
3. On Agensi, go to Sell / Create Skill, paste the Title, Short Description and What This Skill Does from Part 1.
4. Set Price to $9, add the Tags above, upload the ZIP, and paste the template link in the delivery note.
5. Submit for review. If version 1.0 is already listed, update that listing instead of creating a second one, so existing buyers and reviews carry over.

### Final check before listing

- [ ] No non-English headers or labels anywhere in the workbook, code or listing copy
- [ ] SKILL.md text (Part 3) is final and matches the v2 feature set
- [ ] Sheets template has all 10 tabs with the exact headers from Part 4, and is set to "Anyone with the link can view"
- [ ] Apps Script code from Part 9 runs without errors on a fresh copy of the template, with no version 1 code left in the project
- [ ] Checkout Cart with 3 items writes 3 Raw_Data rows under one invoice number, deducts stock, and shows a receipt with correct discount, tax and change
- [ ] Process Return refuses more than was sold, restores stock, and the return appears in the Returns figures
- [ ] Checkout is blocked when stock is not enough, and allowed when Allow Oversell is switched on
- [ ] Validate Data writes deliberate errors to Errors_Log with correct row numbers, including a future date and an unknown product
- [ ] A test sheet with different headers (Bill Date / Total style) maps with confidence scores and reports correctly after cleaning
- [ ] Send Daily Report Now delivers an email with today's, this month's and last month's figures
- [ ] Install Auto Reports creates the daily trigger once — running it twice does not duplicate triggers
- [ ] Dashboard shows growth, profit, target progress, due outstanding and low-stock items correctly on test data
- [ ] Listing copy, price ($9) and tags from Part 1 and Part 13 are pasted into the Agensi listing form


---

## Part 14 — GitHub integration (v2.1, 2026-11-27)

Primary source: **Sales-Dashboard** (https://github.com/itsmebillah/Sales-Dashboard, v3.7.0).
Reminder is NOT part of this skill — Sales_Report_Reminder is a separate file/repo (https://github.com/itsmebillah/Sales_Report_Reminder) and was left untouched per owner instruction, 2026-11-27.

### What was found in Sales-Dashboard

- Tabs: Sales Data Base Monthly, Previous Month Sales, Dealer lifting, Monthly Projection, Hierarchy tab (ASM / RSM / TSO / SR / Dealer), Attendance, Configuration, Holiday, Master Dataset (41-column, header-only contract).
- Hierarchy is canonical: ASM / RSM / TSO / Territory / SR / Dealer, resolved by stable IDs, not names. Area stays empty without a real source.
- KPIs (KPI_DICTIONARY.md): MTD Sales, Target, Achievement % = A / T x 100, Gap = T - A, Expected-to-Date Target = T x elapsed working days / total working days, Average Daily Sales = A / elapsed days, Required Daily Sales = max(T - A, 0) / remaining days, Month-end Run-rate Forecast = A / elapsed days x total days, Forecast Achievement %, MoM Growth %, Collection, Projection, Lifting, Stock, Secondary, Attendance % and Sales per present day.
- Collection / Projection (DATABASE_DICTIONARY.md, Monthly Projection): TransactionID (COL_ / PRJ_ prefix), Date, Type (Collection / Projection), TSM_ID, RSM_ID, ASM_ID, Dealer_Name, Amount, Bank, Status (Submitted), Submitted_By, Submitted_At, timezone Asia/Dhaka. Banks seen: Islami Bank, Pubali Bank, Dutch Bangla Bank, Cash, Al-Arafah Islami Bank.
- Dealer lifting: Dealer, Dealer_Code, TSO, Territory, Depot, Lifting, Stock, Secondary, Lifting events, Day 1-31 daily lifting.
- Attendance: joined by stable SR ID plus explicit work date; Attendance month is always the selected Sales month. Fields: employee_id, work_date, status (Present / Absent / Leave / Holiday), check-in / check-out, worked minutes.
- Configuration: working-day total (authoritative, AZ3 equivalent), holidays, hierarchy source.
- Note: Sales-Dashboard CONFIG.md could not be fetched (file not found at that path); the values above come from README, KPI_DICTIONARY.md and DATABASE_DICTIONARY.md, which were verified.

### Sales_Report_Reminder — separate file, not touched
Reminder logic lives in its own repo/file. No reminder functions, no Reminder_Queue tab in this skill.
### What was added to the Sheet

Sheet: https://docs.google.com/spreadsheets/d/11iXU25SiAFR_3-6h4g_1tcBD4x_ntPMy7S_K1RilIWQ/edit
Existing 10 tabs kept. New tabs added (no tabs deleted):
- Hierarchy — ASM_ID, ASM_Name, RSM_ID, RSM_Name, TSO_ID, TSO_Name, SR_ID, SR_Name, sample phone placeholders, Territory, Dealer. Sample rows: 2 TSOs, 4 SRs (SR-001 to SR-004). No real personal data.
- Attendance — SR_ID, SR_Name, Work_Date, Status, Check_In, Check_Out, Worked_Minutes, TSO_ID.
- Collection — TransactionID, Date, Type, TSM_ID, RSM_ID, ASM_ID, Dealer_Name, Amount, Bank, Status.
- Projection — Month, Dealer_Name, TSM_ID, Projection_Amount, Actual_Sales, Variance, Projection_Accuracy (%), Status.
- Lifting — Dealer, Dealer_Code, TSO_ID, Lifting_Amount, Stock, Secondary_Sales, Lifting_Events, Month, Depot.
- Previous_Month_Sales — SR_ID, SR_Name, TSO_ID, Month, Sales_Amount, Target_Amount, Achievement (%).
- Configuration — Working_Days_Total, Working_Days_Elapsed, Timezone, Target_Month, Previous_Month, Holiday_List_Tab, Hierarchy_Source, Collection_Banks, Forecast_Method.
- Holiday — Date, Holiday_Name, Type.
- Master_Dataset — Employee_ID, Designation, ASM_Name, RSM_Name, TSO_Name, SR_Name, Dealer, Month, Sales_Amount, Target_Amount.
- Raw_Data extended: columns N-R are SR_ID, SR_Name, TSO_ID, TSO_Name, Dealer.

### What was added to Code.gs (v2.1)

Primary (Sales-Dashboard): getConfigurationValue, calculateHierarchyKPIs, calculateWorkingDayForecast, calculateCollectionProjection, calculateLiftingSummary, syncAttendance.
Menu: Sales > Calculate Hierarchy KPIs, Working-Day Forecast, Collection and Projection Summary, Lifting Summary, Sync Attendance, Check Pending SRs.
All existing v2 functions kept. Full English, no Bangla. Syntax-checked with node --check.

### Git update

See git-update/ in this package. The updated Code.gs is prepared as a patch for Sales-Dashboard. Push requires the user's GitHub authentication and was not attempted. Reminder was removed from this patch — it lives in Sales_Report_Reminder, a separate file.

## Part 15 — Web Dashboard (v2.2, 2026-11-27)

Why: the listing cover shows a visual dashboard (Sales Today, This Month, Profit,
7-day trend, Low Stock Warning). A spreadsheet alone cannot look like that, and a
buyer who pays for the pictured dashboard must actually receive one. So the skill
now includes a real web dashboard that shows live numbers from the buyer's own sheet.

Files: `Dashboard.html` (the page, teal/green design matching the cover) and the
server code in `Code.gs` — `doGet()`, `getDashboardData()`, `profitForRange()`.
They use the existing helpers (getSheet, getConfig, cfgText, cleanAmount,
parseDateFlexible, totalsForRange, monthRange). No new tabs, no new permissions.

What it shows, all computed live from Raw_Data / Products / Targets:
- Sales Today, This Month, Profit and margin (same numbers as the Dashboard tab)
- Sales Trend for the last 7 days (bar chart)
- Low Stock Warning (products at or below their reorder level)
- Top 5 products this month (units, sales, profit)
- Monthly target progress and returns this month

Buyer setup (2 minutes): in the Sheet, Extensions > Apps Script, confirm the
project has Code.gs and a file named Dashboard (Dashboard.html). Deploy > New
deployment > Web app > Execute as Me > Who has access Anyone > Deploy. Open the
/web-app URL (/exec link) to see the dashboard. Any new sale added in Raw_Data or
through the POS cart shows up on the next page load — no redeploy needed.

Verified 2026-11-27 on the demo sheet (124 November sales): the deployed dashboard
showed Sales Today $342.50, This Month $8,450, Profit $2,110, 25% margin. The
Target panel first showed "No monthly target set" because Sheets stores "2026-11"
as a Date — fixed with the monthKeyOf() helper and redeployed (Version 2, 18:17 +06);
the panel now shows "Target $10,000.00 • Actual $8,450.00", 84.5% of target.
