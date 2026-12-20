# Dashboard Module

**Path:** `app/Modules/Dashboard/`

Provides the admin catalog dashboard for core users, covering products, consultations and services. It has no database models of its own; it reads Product module data through `DashboardRepository`.

## Service

| Service | Audience | Data Aggregated |
|---------|----------|----------------|
| `CoreDashboardService` | Core users (Admin/Super Admin) | For products, consultations and services: counts by status plus a `featured` count. Also the category total, the 6 most recent products (with category) and the 5 most recent consultations and services. Archived rows are excluded everywhere |

`CoreDashboardService` builds `CoreDashboardDTO` from `DashboardRepository::getCoreStats()`, `getCoreRecentProducts()`, `getCoreRecentConsultations()` and `getCoreRecentServices()`. Each recent item carries `id`, `name`, `image` (public URL), `status`, `is_featured` and `created_at`.

## DTO

| DTO | Description |
|-----|--------------|
| `CoreDashboardDTO` | Payload keys: `products`, `consultations`, `services` (each `total`, `draft`, `submitted`, `published`, `inactive`, `featured`), `catalog` (`categories`), `recent_products`, `recent_consultations`, `recent_services` |

## Controller and route

| Controller | Route | Purpose |
|------------|-------|---------|
| `Admin/DashboardController` | `GET /admin/dashboard/core` (`admin.dashboard.core`) | Admin dashboard view |

Defined in `Routes/admin.php` with `web`, `auth`, `verified`, `check` middleware.

## Permission and policy

`DashboardPermission` has one value, `dashboard.core.view`. `DashboardPolicy::viewCore` (Gate ability `viewCoreDashboard`) requires that permission and a core user.

## Login redirect

After login, core users go to `/admin/dashboard/core`. All other user types go to their `/profile` page (`config('fortify.home')` is `/profile`).

## Frontend

- `resources/js/Modules/Dashboard/admin/pages/core/Index.tsx`, top to bottom:
  - `Overview`: a greeting, the total number of listings with the published share, and "New product / consultation / service" buttons, each shown only with its create permission.
  - `Statistics`: four gradient tiles (products, consultations, services, categories), each with its published and featured counts.
  - `StatusBreakdown`: one card per catalog type, with a bar per status showing its count and share, plus the featured count.
  - `RecentProducts` (table) and `RecentList` (recent consultations and services, side by side).
- `components/core/catalog.ts` holds the shared status list and the per-type links, permissions, icons and tile colors.
- Types in `resources/js/Modules/Dashboard/admin/types/dashboard.ts`

## Notes

- The vendor, company and customer dashboards, and the storefront `/dashboard`, were removed. The migration `2026_12_18_130000_remove_non_core_dashboard_permissions` (Auth module) deletes their permissions.
