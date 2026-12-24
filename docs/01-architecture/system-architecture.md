# System Architecture

## Overview

DineFlow is a **modular monolith** with DDD-inspired module separation. Business logic lives in self-contained modules under `app/Modules/`. The React frontend mirrors that layout under `resources/js/Modules/`.

The app has two surfaces:

| Surface | Paths | Who | Layout |
|---------|-------|-----|--------|
| Staff ordering screen | `/tables`, `/orders`, `/settings` | Admin and staff users taking orders | Full screen, no layout (`StaffShell`) |
| Admin panel | `/admin/...` | Admin users | `AdminLayout` |

Nine backend modules: Auth, CMS, Dashboard, Notification, Order, Print, Product, Report and User.

Users are typed by `App\Modules\User\Enums\UserType`:

| Type | Who | Main surface |
|------|-----|--------------|
| `admin` | Super Admin, Developer and Manager roles | Admin panel (and the staff screen) |
| `staff` | Staff role; self-registered accounts start here, pending | Staff ordering screen |

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | PHP 8.4, Laravel 13 |
| Frontend | React 19, Inertia.js v3, TypeScript |
| Web auth | Laravel Fortify |
| API auth | Laravel Sanctum |
| RBAC | Spatie Laravel Permission |
| Database | MySQL |
| Styling | Tailwind CSS v4 |
| Routing helpers | Laravel Wayfinder |
| PDFs | mPDF (`generatePDF()` helper) |
| Spreadsheet import | Maatwebsite Excel (seeders) |
| Toasts | sonner |
| Dialogs | Headless UI |
| Testing | Pest v4 |

## Architecture style

- Modular monolith: one service provider per module.
- Service layer for business logic and transactions.
- Repository pattern for queries.
- Readonly DTOs between controllers and services.
- Policy-based authorization (see [RBAC](../04-core/role-permission-system.md)).
- Observers for slugs, tracking numbers, cascade soft-deletes, file cleanup and cache invalidation.
- PHP backed enums for every status and type column.

## Directory layout

```plaintext
app/
├── Helpers/                    # Global helpers, autoloaded via _index.php
│   └── utility.php             # generateTrackingNumber(), uploadFile(), replaceFile(), generateSlug(),
│                               # bootModel(), categoryMenu(), generatePDF(), configuration()
├── Http/
│   ├── Controllers/Controller.php
│   └── Middleware/
│       ├── CheckUser.php               # alias `check`: blocks users whose profile isn't active
│       └── HandleInertiaRequests.php   # shared Inertia props
├── Models/
│   └── User.php                # Shared User model (never duplicated in modules)
├── Providers/
│   ├── AppServiceProvider.php  # defaults, middleware aliases, Blueprint macros
│   └── EventServiceProvider.php
└── Modules/
    ├── Auth/                   # Fortify wiring, roles, permissions, profile/security pages
    ├── CMS/                    # Restaurant tables, restaurant settings, staff tables/settings screens
    ├── Dashboard/              # Admin sales dashboard
    ├── Notification/           # Email (plus SMS/WhatsApp stubs) notifications, test page
    ├── Order/                  # Orders, rounds, items; staff history; admin order pages
    ├── Print/                  # Print jobs, the queued printer job, printers, Print requests
    ├── Product/                # Menu products and categories
    ├── Report/                 # Item sales, item summary, daily sales, daily close
    └── User/                   # User accounts and profiles, account status pages
```

## Module structure

```plaintext
ModuleName/
├── Controllers/
│   ├── Admin/
│   ├── Api/
│   └── Frontend/
├── Database/
│   ├── Factories/
│   ├── migrations/
│   └── Seeders/
├── DTOs/
├── Enums/                      # {Module}Permission + status/type enums
├── Http/
│   ├── Requests/{Admin,Api,Frontend}/
│   └── Resources/{Admin,Api,Frontend}/
├── Models/
├── Observers/
├── Policies/
├── Providers/
├── Repositories/
├── Routes/
│   ├── admin.php
│   ├── api.php
│   └── web.php
└── Services/
```

Optional: `Actions/`, `Events/`, `Listeners/`, `Middleware/`, `Traits/`, `Imports/` (Product), `Mail/` and `Resources/views/emails/` (Notification).

Each module registers itself in `Providers/{Module}ServiceProvider.php`: `loadMigrationsFrom()`, `loadRoutesFrom()` for each route file, `loadViewsFrom()` where needed, `Gate::policy()` bindings and `Model::observe()` registrations. All providers are listed in `bootstrap/providers.php`.

`routes/web.php` is empty; `routes/api.php` only mounts the Auth module's API routes under `/api/v1`.

## Middleware

| Alias | Class | Purpose |
|-------|-------|---------|
| `check` | `App\Http\Middleware\CheckUser` | On every authenticated group. Redirects (or returns JSON 403/423/404) unless `user.profile.status` is `active` |
| `role` | `Auth\Middleware\RoleMiddleware` | Role gate |
| `permission` | `Auth\Middleware\PermissionMiddleware` | Permission gate |
| `api.authenticate` | `Auth\Middleware\ApiAuthenticate` | API auth helper |

Route groups:
- Admin routes use `web, auth, verified, check`. CMS admin routes omit `verified`.
- Staff screen routes use `web, auth, check`. Their controllers authorize with `OrderPolicy::create`, which allows admin and staff users.
- `/` redirects to `/tables`.

## Shared Inertia props

`HandleInertiaRequests::share()` provides on every page:

| Prop | Content |
|------|---------|
| `name` | `config('app.name')` |
| `auth.user` | Authenticated user with `profile` loaded |
| `auth.permissions` | Permission names via roles, plus a synthetic `user-roles.access` when the user can manage roles |
| `auth.roles` | The user's role names |
| `sidebarOpen` | From the `sidebar_state` cookie |
| `categoryMenu` | Cached (1h) active categories: id, name, name_ja, slug, art. Empty on `/admin` pages, which don't show it |
| `configuration` | Cached (1h) restaurant settings, plus up to 8 categories and 4 products |
| `adminCounts` | On `/admin` pages for users with `order.view`: `pending` and `cancelRequests` counts for the sidebar badges |

## Cross-module conventions

- **Uploads:** `uploadFile()` and `replaceFile()` store files on the `public` disk under `config('misc.uploads.directories.{type}')`. The file name is a slug of the given name, with a number added when taken. `replaceFile()` keeps the old path when no new file is given, and otherwise deletes the old file. Product photos go to `uploads/products`, category photos to `uploads/product_categories`. Files are served through the `public/storage` link (`php artisan storage:link`).
- **Tracking numbers:** `generateTrackingNumber('ORD')` returns `ORD-{ddmmyy}-{000001}`, counting up within the day. `OrderObserver::creating` calls it when an order has none.
- **Audit columns:** the `defaultFields()` migration macro plus `bootModel()` (or observers) stamp `created_by`, `updated_by` and `deleted_by`. Deleting also sets `is_archive`.
- **Cascade deletes:** handled in observers (`deleting`), not by database foreign keys.
- **Money:** product prices are whole yen, tax included (unsigned integers). Order totals, item prices and payment amounts are decimals.
- **Caching:** `configuration()` and `categoryMenu()` are cached for an hour under the `configuration` and `category_menu` keys. `ConfigurationObserver`, `ProductCategoryObserver` (create, update, delete, restore) and `ProductObserver` clear them, so changes show at once.
- **No lazy loading:** `AppServiceProvider` calls `Model::preventLazyLoading()` outside production, so a relation that isn't eager loaded throws in tests and local development instead of causing an N+1 query. Eager load with `with()` or `load()`.
- **Indexes:** besides the `defaultFields()` indexes, `orders` is indexed on (`order_status`, `order_date`), (`order_status`, `paid_at`) and `table_number`; `order_rounds` and `order_items` on `order_id`, and `order_items` on `round_id` and `product_id`.

## Core flows

```plaintext
Staff screen:  /tables ──► pick table ──► add items ──► send round ──► POST /orders
                                                                      │
                                   OrderService::placeRound() ◄───────┘
                                   (open order for the table, or a new one;
                                    new round + items; total updated; RoundPlaced fired)
                                                  │
                     Print module: QueueKitchenTicket ──► print job queued
                                   ──► SendPrintJob ──► TicketPrinter

Admin panel:   Pending orders ──► order page ──► take payment ──► Completed
                             └──► cancel order ──────────────────► Cancelled
               Cancel requests ──► cancel the order / decline (back to pending)
```

Notifications: email verification and welcome mail on sign-up, password-reset mail, and a test send from `/admin/notifications`.

## Frontend structure

```plaintext
resources/js/
├── app.tsx             # Inertia bootstrap: page + layout resolution
├── actions/            # Wayfinder-generated controller action helpers
├── routes/             # Wayfinder-generated named route helpers
├── wayfinder/          # Wayfinder runtime
├── Core/
│   ├── Admin/          # Admin shell: components (Sidebar, Header, Table, Pagination, Form kit,
│   │                   # GripIcon, …), composables (usePermission, useDragSort, …), navigation, utils
│   ├── Frontend/       # Shared pieces for non-admin pages
│   ├── Layouts/        # AdminLayout, AuthLayout, FrontendLayout
│   └── Shared/         # UI primitives, composables, types, utils
└── Modules/
    └── {Module}/
        ├── admin/      # components/, composables/, pages/, types/, index.ts
        └── frontend/   # same shape, for staff-screen and account pages
```

### Admin form kit

`resources/js/Core/Admin/components/Form/index.tsx` holds the shared form pieces in the design's style: `FormPage`, `BackLink`, `FormCard`, `FormDialog` (centred dialog, bottom sheet on phones), `FormSection`, `FormField`, `FormInput`, `FormSelect`, `FormTextarea`, `FormSwitch`, `SwitchRow`, `SubmitButton` and `FieldError`. Add and edit forms open in a `FormDialog` from their list page; the `Create` and `Edit` pages wrap the same form in `FormPage`.

### Page resolution

Controllers render `Module/Section/area/Page` (e.g. `Product/Admin/products/Index`). `app.tsx` resolves this to `resources/js/Modules/Product/admin/pages/products/Index.tsx` (the section segment is lower-cased). Auth pages render `auth/*` and live in `Modules/Auth/frontend/pages/auth/`.

### Layouts

- No layout: the staff screen pages `CMS/Frontend/tables/Index`, `CMS/Frontend/settings/Index` and `Order/Frontend/orders/Index`. They draw their own chrome with `StaffShell`.
- `AuthLayout`: `auth/Login`, `auth/Register`, `auth/ForgotPassword`, `auth/ResetPassword`, `auth/ConfirmPassword`, `auth/VerifyEmail`. Login and ConfirmPassword draw the design's centred card with `AuthCard` and `PasswordField` (`Modules/Auth/frontend/components/AuthCard.tsx`).
- `FrontendLayout`: other `auth/*` pages and pages whose name contains `/Frontend/`.
- `AdminLayout`: everything else.

### Admin design

The admin shell follows the DineFlow admin design: a 236px sidebar on a `#F4F6F8` background, white cards with `#DADFE5` borders, and the main blue `#1F5FBF`. Other colours: ink `#1B222B`, soft text `#58636F`, green `#1E8A4C`, red `#C8372D`. The shell styles live in `resources/css/admin/momo-shell.css`. The order desk, reports, dashboard and login card share `resources/css/admin/order-desk.css`, scoped under `.od`; the print styles (Print requests, the print dialog, the ticket) are in `resources/css/admin/print.css`. The staff screen's styles live in `resources/css/staff.css`.

### Dish drawings

Products and categories without a photo show a dish drawing. The `art` column stores a spec such as `curry:#C8641F:meat`. `dishArt()` in `Modules/CMS/frontend/composables/art.ts` turns it into an SVG; `artFor()` picks one from the item's names when `art` is empty.

## Authentication flow

### Web

```plaintext
User → Fortify login → session → `check` middleware → Inertia pages
```

`Auth\Http\Responses\LoginResponse` decides where to go after login: admin users go to `/admin/dashboard` and staff to the staff screen (`/tables`).

### API

```plaintext
Client → Bearer token (Sanctum) → /api/... read endpoints
```

No endpoint issues tokens yet. See [06-api/authentication-api.md](../06-api/authentication-api.md).

## API architecture

- Auth lookups under `/api/v1/`; module endpoints under `/api/`.
- Sanctum token authentication (the product-category lookup is public).
- Eloquent API Resources for JSON responses.
- All module endpoints are read-only.
