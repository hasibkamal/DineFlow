# Dashboard Module

**Path:** `app/Modules/Dashboard/`

The admin dashboard: the sales of a picked period (today by default), what is happening in the restaurant right now, and sales over time. It has no models of its own; `DashboardRepository` reads Order data. It also still sends product counts and the newest products, which the page no longer shows.

## Service

`CoreDashboardService::getDashboard($from, $to)` builds a `CoreDashboardDTO` from the repository:

| Key | Source | Content |
|-----|--------|---------|
| `products` | `getCoreStats()` | Product counts by status (`active`, `hidden`) and total, archived rows excluded |
| `catalog` | `getCoreStats()` | `categories`: the category count |
| `recent_products` | `getCoreRecentProducts()` | The 6 newest products with category, photo URL and status |
| `sales` | `getSalesStats($from, $to, now())` | See below |

### Sales stats

A sale is a completed, non-archived order, counted when it was paid (or when it was ordered, if it was never paid), the same rule as the Report module.

The period is compared with the same weekday last week when it is one day, and with the same number of days before when it is longer. A period that ends today is compared up to the same time of day.

| Key | Content |
|-----|---------|
| `total`, `orders`, `average`, `uber` | The period's sales, order count, average order and Uber sales |
| `payments` | The period's `cash`, `card` and `paypay` totals |
| `compare` | The compared period's `total`, its first day (`from`) and the period's length in `days` |
| `now` | Open orders: `cancel_requests`, `print_requests` (open print jobs, as on Print requests), `pending` and the `unpaid` amount; plus all `completed` and `canceled` orders |
| `tables` | Each active table, with its oldest open order (`order_id`, `since`) when occupied |
| `hours` | Sales per hour, the period (`current`) against the whole compared days (`previous`), 11:00 to 23:00 plus any other hour with sales |
| `best` | The period's six best-selling items, per price |
| `days` | Restaurant and Uber sales for each of the last 10 days |
| `months` | Completed orders per month, this `year` (`current`) and last year (`previous`) |

## Controller and route

| Controller | Route | Purpose |
|------------|-------|---------|
| `Admin/DashboardController` | `GET /admin/dashboard` (`admin.dashboard.core`) | The dashboard page; takes `period` (the `ListPeriod` values, `today` by default) and, for `custom`, `from` and `to` |

Defined in `Routes/admin.php` with `web`, `auth`, `verified`, `check`.

## Permission and policy

`DashboardPermission` has one value, `dashboard.core.view`. `DashboardPolicy::viewCore` (Gate ability `viewCoreDashboard`) requires that permission and an admin user.

## Login redirect

After login, admin users go to `/admin/dashboard`. Staff go to the staff screen (`/tables`).

## Frontend

`resources/js/Modules/Dashboard/admin/pages/core/Index.tsx` shows the date and time with the period picker, then the cards in `components/core/`. The styles are the dashboard and chart sections of `resources/css/admin/order-desk.css`, ported from the admin design.

| Component | Shows |
|-----------|-------|
| `SalesHero` | The period's sales and change against the compared period, orders, average order, Uber, and each payment method's share |
| `HappeningNow` | Cancel requests, print requests, pending orders with the amount not paid yet, completed and cancelled orders, each linking to its order list |
| `TablesNow` | The tables, green when empty and red with the time seated when occupied; an occupied table opens its order |
| `SalesByHour` | Sales by hour against the compared period |
| `BestSellers` | The period's best-selling items |
| `LastDays` | Restaurant and Uber sales for the last 10 days, stacked, with the daily average of the 9 days before today |
| `OrdersByMonth` | Completed orders per month, this year or last year |
| `Bars` | The column chart the charts share: axis, legend and a tooltip on hover, focus or tap |
