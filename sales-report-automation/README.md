# Sales Report Automation — v2.2

A complete sales system for small shops, built entirely in Google Sheets.
POS checkout, stock, real profit, a live web dashboard, and a daily report
by email. $9 one-time on Agensi: https://www.agensi.io/skills/sales-report-automation

## Files

- `Code.gs` — the full Apps Script (v2.2): setup, multi-item POS checkout,
  returns, stock, smart mapping, cleaning, 14-point validation, reports,
  email, backup, sales-team features (hierarchy KPIs, working-day forecast,
  collection/projection, lifting, attendance sync), plus the web dashboard
  server code (`doGet`, `getDashboardData`, `profitForRange`).
- `Dashboard.html` — the live web dashboard page (Sales Today, This Month,
  Profit, 7-day trend, low stock, top products, target progress).
- `SKILL.md` — the instructions an AI agent follows to set this up.
- `sales-report-automation-skill.md` — the full skill document (Parts 1–15).

## Setup (about 15 minutes)

1. Create a blank Google Sheet.
2. Extensions > Apps Script, paste `Code.gs`, save, reload the sheet.
3. Sales > Setup Workbook — all 10 tabs are created.
4. In Config_Mapping, set Business Name, Currency, Timezone, Report Email.
5. Add products (Unit Price, Cost Price for profit, Stock, Reorder Level).
6. Sell from POS_Entry, or paste old data and confirm the mapping once.
7. Optional: Deploy > Web app (2 minutes) to get the live dashboard link —
   create an HTML file named `Dashboard` with `Dashboard.html` first.

## Notes

- This is a standalone system for its own sheet. It does not replace or
  change the Sales-Dashboard platform code (`Code.gs` at the repo root).
- All labels and messages are in English.
- Sales_Report_Reminder is a separate repo/file and is not part of this code.
