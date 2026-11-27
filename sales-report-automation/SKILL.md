---
name: sales-report-automation
description: Turn any sales spreadsheet into daily, weekly and monthly reports with smart column mapping, multi-item POS checkout, stock, profit, targets and an error dashboard for small businesses.
---

# Sales Report Automation — Advanced POS, Stock, Profit & Instant Reports

Run your counter and your reports from one Google Sheet. Enter sales in a multi-item POS cart, or paste your existing sales data in any common layout. Stock deducts itself, invoices number themselves, and the dashboard shows today's sales, profit, targets, customer dues and every data error — instantly.

Fully in English, including all headers, labels, settings and messages. No server, no API key, no paid software. Everything runs in the buyer's own Google account.

## What you get

- `Code.gs` — the full Apps Script: setup, multi-item POS checkout, returns, stock, smart mapping, cleaning, validation, reports, email and backup, plus the web dashboard server code (`doGet`, `getDashboardData`).
- `Dashboard.html` — the live web dashboard page (Sales Today, This Month, Profit, 7-day trend, low stock, top products, target progress). It shows the buyer's own numbers from their sheet.
- This `SKILL.md` — the instructions the agent follows.
- `sample-data.csv` — sales data with different headers (`Bill Date`, `Total`, `Item`) to test smart mapping, including two bad rows and a total row.
- A 10-tab workbook, created by the script: Dashboard, POS_Entry, Raw_Data, Products, Customers, Inventory_Log, Config_Mapping, Targets, Reports, Errors_Log.

## Setup (about 15 minutes)

1. Create a blank Google Sheet.
2. Go to Extensions > Apps Script, paste `Code.gs`, save, and reload the sheet.
3. Use Sales > Setup Workbook. This creates all 10 tabs, sample products, and the Config_Mapping settings.
4. In Config_Mapping, set your Business Name, Currency Symbol, Date Format, Timezone, Tax Name and Tax Rate, Report Email, and Daily Report Time.
5. Add your products and prices on the Products tab (Unit Price, Cost Price for profit, Stock on Hand, Reorder Level).
6. Either sell through POS_Entry, or paste your existing data into a sheet named `Import` and use Sales > Propose Mapping, then Sales > Apply Proposed Mapping.
7. Set a monthly target on the Targets tab. Open the Dashboard — your report is already there.

## Web dashboard (about 2 minutes, optional but recommended)

The listing picture shows a web dashboard — the buyer actually gets it:

1. In the same Apps Script project, create a new file: click + next to Files, choose HTML, name it exactly `Dashboard`, and paste the contents of `Dashboard.html`.
2. Save (the project already contains `doGet`, `getDashboardData` and `profitForRange` in `Code.gs`).
3. Deploy > New deployment > Web app > Execute as Me > Who has access Anyone > Deploy.
4. Open the web app URL (/exec link). It shows Sales Today, This Month, Profit and margin, the last-7-days trend, Low Stock Warning, Top 5 products and the monthly target progress — all live from the sheet. New sales show up on the next page load; no redeploy needed.

## POS checkout

- Fill the cart on POS_Entry (rows 4–13): Product (dropdown from Products), Quantity, Unit Price (fills from Products, editable), Line Total calculates itself.
- Set Customer (blank = walk-in), Payment Method, Discount (%), Amount Paid for cash sales, and Notes.
- Run Sales > Checkout Cart. The script checks stock (unless Allow Oversell is on), applies the discount across lines, adds tax unless Tax Included is on, creates an invoice number (e.g. INV-20261127-0001), writes one Raw_Data row per line, deducts stock, logs the movement in Inventory_Log, and shows a receipt with the total and change.
- Returns: Sales > Process Return, enter the Invoice No. The script writes Return rows, restores stock, and logs the return. Never record a refund as a normal sale with a negative quantity.

## Smart mapping

1. Detect the real header row: scan the first 10 rows for a row where at least three cells match known field words.
2. Guess by fuzzy header match (case, spaces, underscores and punctuation ignored): `Bill Date` = Date, `Total` = Amount, `Item` = Product, `Qty` = Quantity, `Customer Name` = Customer, `Paid By` = Payment Method.
3. Guess from the data when a header is unclear: 80%+ dates = Date, 80%+ numbers = Amount, small whole numbers = Quantity.
4. Score every guess High, Medium or Low. Show the mapping, the confidence and five cleaned sample rows, and wait for the buyer's confirmation. Save it in Config_Mapping and reuse it. Re-map only if the saved columns are no longer found.
5. Clean automatically, and count every change: strip currency symbols, commas and currency words from amounts; treat `(500)` as a negative/return value; parse six date formats using the Date Format setting; normalise payment words to Cash, Card, Mobile Payment, Due / Credit or Other; trim spaces; remove Total/Subtotal/Grand Total rows.

## Rules

1. Never invent a missing date, amount, price or stock figure. Flag it as an error instead.
2. Never drop a row silently. Every excluded row goes to Errors_Log with its row number and reason.
3. Always state how many rows were included and how many were excluded when presenting a report.
4. Ask for mapping confirmation only once. Save it and reuse it.
5. Use the buyer's currency, tax name and rate, date format and timezone from Config_Mapping for every output.
6. Never complete a checkout that would take stock below zero unless Allow Oversell is on in Config_Mapping.
7. Treat a return as a return. Never record a refund as a normal sale with a negative quantity.
8. Profit is shown only from Cost Price. If a product has no cost price, say profit is incomplete instead of guessing it.
9. If Date or Amount cannot be identified at all, stop. Do not build a report. Tell the buyer exactly which two columns are needed.

## Validation — 14 checks

Every row in Raw_Data is checked: total/summary row, missing date, unreadable date, future date, missing amount, amount is text, negative amount (unless a Return), quantity not a number or negative, quantity zero, unknown Type (must be Sale or Return), amount zero, duplicate row, duplicate invoice line, oversell above stock on hand. Failures go to Errors_Log with the source row number, the problem and how to fix it.

## Reports

- Dashboard: Sales Today / This Week / This Month, Growth vs Last Month, Profit and Margin This Month, Number of Sales, Average Sale Value, Returns This Month, Due / Credit Outstanding, Sales Last Month, Monthly Target Progress, Top 5 Products, Top 5 Customers, Payment Breakdown, Sales by Category, Low Stock, Errors Needing Attention.
- Reports tab: daily, monthly, profit by product, and customers who owe.
- Targets tab: monthly target vs actual, achievement %, remaining.
- Scheduled: Sales > Set Up Scheduled Reports sends a daily report at the Daily Report Time, a weekly report on Mondays, a daily low-stock alert, and a weekly backup copy of the workbook. Set Report Email in Config_Mapping first.

## What this skill does not do

- It does not read sales data from PDF files, photos or scanned receipts.
- It does not handle merged, two-line headers or data already arranged as a pivot table — paste the flat table underneath instead.
- It is not an inventory or accounting system. Stock levels, invoices, tax filing and payroll beyond the features above are out of scope.
- It holds one business's data per workbook. Multi-branch consolidation is a customisation, not part of the standard package.

## Agent workflow

1. Ask for the starting point: an existing sheet or CSV, or a fresh start with POS entry.
2. Inspect before touching: detect the header row, read the headers and first 20 rows, note blank rows, total rows and mixed date formats.
3. Run smart mapping, show the mapping with confidence and five cleaned sample rows, and wait for confirmation.
4. Save the confirmed mapping in Config_Mapping, with currency, tax, date format, timezone, report email and targets.
5. Clean and normalise the data into Raw_Data standard columns.
6. Validate every row against the 14 checks. Write failures to Errors_Log with row numbers.
7. Build the reports from valid rows only, including profit, returns and due amounts.
8. Present the dashboard summary in plain language: today's sales, growth against yesterday, this month against last month, top product, profit, target progress, due outstanding, low-stock items and the error count.
9. On later imports, skip mapping unless the health check fails.
10. For POS use, read the cart back before checkout — items, discount, tax and total — so the owner can catch a mistake before stock moves.
