# Dashboard Module

**Path:** `app/Modules/Dashboard/`

The admin dashboard: today's sales and what is happening in the restaurant right now, plus a menu summary. It has no models of its own; `DashboardRepository` reads Order and Product data.

## Service

`CoreDashboardService::getDashboard()` builds a `CoreDashboardDTO` from the repository:

| Key | Source | Content |
|-----|--------|---------|
| `products` | `getCoreStats()` | Product counts by status (`active`, `hidden`) and total, archived rows excluded |
| `catalog` | `getCoreStats()` | `categories`: the category count |
| `recent_products` | `getCoreRecentProducts()` | The 6 newest products with category, photo URL and status |
| `sales` | `getSalesStats(now())` | See below |

### Sales stats

Cancelled orders are left out of every sales figure.

| Key | Content |
|-----|---------|
| `total` | Today's sales |
| `last_week` | Sales on the same day last week |
| `orders` | Today's order count |
| `average` | Average order value today |
| `payments` | Today's `cash`, `card` and `paypay` totals |
| `now` | Open orders: `pending` count, `cancel_requests` count and `unpaid` amount, plus today's `completed` and `canceled` counts |
| `tables` | Each active table and whether it has an open order |
| `hours` | Sales by hour today, against the same day last week |
| `best` | Today's best-selling items |
| `days` | Sales for each of the last 10 days |

## Controller and route

| Controller | Route | Purpose |
|------------|-------|---------|
| `Admin/DashboardController` | `GET /admin/dashboard/core` (`admin.dashboard.core`) | The dashboard page |

Defined in `Routes/admin.php` with `web`, `auth`, `verified`, `check`.

## Permission and policy

`DashboardPermission` has one value, `dashboard.core.view`. `DashboardPolicy::viewCore` (Gate ability `viewCoreDashboard`) requires that permission and an admin user.

## Login redirect

After login, admin users go to `/admin/dashboard/core`. Staff go to the staff screen (`/tables`).

## Frontend

`resources/js/Modules/Dashboard/admin/pages/core/Index.tsx` lays out the cards in `components/core/`:

| Component | Shows |
|-----------|-------|
| `SalesHero` | Today's sales, change against last week, order count, average order and the payment split |
| `HappeningNow` | Pending orders, cancel requests, unpaid amount, completed and cancelled today, with links to the order lists |
| `TablesNow` | The tables, busy or free |
| `SalesByHour` | Sales by hour, today against last week |
| `BestSellers` | Today's best-selling items |
| `LastDays` | Sales for the last 10 days |
| `MenuSummary` | Product and category counts, and the newest products |
| `Card` | The shared card frame |
