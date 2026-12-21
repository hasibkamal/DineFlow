# Report Module

**Path:** `app/Modules/Report/` (frontend: `resources/js/Modules/Report/admin/`)

Sales reports and the end-of-day cash close. The reports read Order data through `ReportRepository`; the module's only table is `daily_closes`.

## What counts as a sale

Only orders that are `completed`, not archived and not deleted count. An order's sale date is `paid_at`, or `order_date` when it was never paid. Item reports leave out deleted order items and Uber sales, which have no items.

## Reports

| Page | Route | Rows |
|------|-------|------|
| Item wise sales | `GET /admin/reports/item-sales` (`admin.reports.item-sales`) | One row per item, price and day |
| Item summary | `GET /admin/reports/item-summary` (`admin.reports.item-summary`) | One row per item and price over the period, with its share of sales |
| Daily sales | `GET /admin/reports/daily-sales` (`admin.reports.daily-sales`) | One row per day: orders, restaurant, Uber, cash, card, PayPay and total |

All three take `period` (the `ListPeriod` values; `today` by default, `custom` with `from` and `to`). The item reports also take `category` and `product`. An item sold at two prices shows as two rows.

The page gets every row of the period at once, then searches, sorts and pages them in the browser. "Excel (CSV)" downloads the rows as a UTF-8 CSV that Excel opens. "PDF or print" opens the report on paper and uses the browser's print dialog, where "Save as PDF" keeps a PDF.

## Daily close

| Route | Purpose |
|-------|---------|
| `GET /admin/reports/daily-close` (`admin.reports.daily-close.index`) | The close page for `?date=` (today by default) |
| `POST /admin/reports/daily-close` (`admin.reports.daily-close.store`) | Save the close and print the slip |

The page shows the day's sales and, for today, how many orders are still open. Staff enter the opening cash (¥30,000 by default) and count each note and coin (`CashDenomination`). The page then compares what should be in the drawer (cash sales plus opening cash) with the counted total.

`DailyCloseService` recomputes every total on the server and saves a snapshot to `daily_closes`, one row per business date. Closing a day again replaces its close. The close slip prints from the browser, because the print client only prints order tickets.

`StoreDailyCloseRequest` rejects a future date, negative counts, a note longer than 80 characters and a close with no cash counted.

## Permissions

| Permission | Allows |
|------------|--------|
| `report.view` | The three sales reports (`ReportPolicy::viewSales`) |
| `report.daily-close` | The daily close (`ReportPolicy::closeDay`) |

Both need an admin user. The Super Admin, Developer and Manager roles have both permissions.
