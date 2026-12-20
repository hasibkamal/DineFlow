# System Architecture

## Overview

Website follows a **modular monolith** architecture with DDD-inspired module separation. All business logic is organized into self-contained modules under `app/Modules/`; the React frontend mirrors that layout under `resources/js/Modules/`.

The application is a product catalog with an admin panel and a public storefront. Six backend modules remain: Auth, CMS, Dashboard, Notification, Product and User.

Users are typed by `App\Modules\User\Enums\UserType`:

| Type | Who | Main surface |
|------|-----|--------------|
| `core` | Platform staff (Super Admin, Developer, Admin) | Admin panel (`/admin/...`) |
| `customer` | Self-registered storefront accounts (no role) | Storefront and their `/profile` page |

`company` and `vendor` remain enum cases, but nothing creates those accounts since the Company and Vendor modules were removed.

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | PHP 8.4, Laravel 13 |
| Frontend | React 19, Inertia.js v3, TypeScript |
| Web Auth | Laravel Fortify (incl. 2FA) |
| API Auth | Laravel Sanctum |
| RBAC | Spatie Laravel Permission v7 |
| Database | MySQL |
| Styling | Tailwind CSS v4 |
| Routing helpers | Laravel Wayfinder |
| PDFs | mPDF (`generatePDF()` helper) |
| Spreadsheet import | Maatwebsite Excel (catalog seeders) |
| Charts | Chart.js + react-chartjs-2 |
| Client state | Zustand (cart) |
| Testing | Pest v4 |

## Architecture Style

- Modular monolith — one service provider per module
- Service layer for business logic and transactions
- Repository pattern for queries
- Readonly DTOs between controllers and services
- Policy-based authorization (see [RBAC](../04-core/role-permission-system.md))
- Observers for slug generation, cascade soft-deletes and cache invalidation
- PHP backed enums for every status/type column

## Directory Layout

```plaintext
app/
├── Helpers/                    # Global helpers, autoloaded via _index.php
│   ├── response.php            # responseOk(), responseCreated(), responseError(), …
│   └── utility.php             # generateTrackingNumber(), uploadFile(), replaceFile(), generateSlug(),
│                               # bootModel(), categoryMenu(), generatePDF(), configuration()
├── Http/
│   ├── Controllers/Controller.php
│   └── Middleware/
│       ├── CheckUser.php               # alias `check` — blocks users whose profile isn't active
│       └── HandleInertiaRequests.php   # shared Inertia props
├── Models/
│   └── User.php                # Shared User model (never duplicated in modules)
├── Providers/
│   ├── AppServiceProvider.php  # defaults, middleware aliases, Blueprint macros
│   └── EventServiceProvider.php
└── Modules/
    ├── Auth/                   # Fortify wiring, roles, permissions, profile/security pages
    ├── CMS/                    # Sliders, site configuration, homepage, about/contact pages, error logs
    ├── Dashboard/              # Product-based admin dashboard
    ├── Notification/           # Email (plus SMS/WhatsApp stubs) notifications, test page
    ├── Product/                # Products, categories, storefront catalog
    └── User/                   # User profiles, user management, account status pages
```

## Module Structure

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

Optional: `Actions/`, `Events/`, `Listeners/`, `Middleware/`, `Traits/`, `Helpers/` (Auth), `Imports/` (Product), `Mail/` and `Resources/views/emails/` (Notification).

Each module registers itself in its `Providers/{Module}ServiceProvider.php`: `loadMigrationsFrom()`, `loadRoutesFrom()` for each route file, `loadViewsFrom()` with a lowercase namespace (e.g. `notification::emails.welcome`), `Gate::policy()` bindings and `Model::observe()` registrations. All providers are listed in `bootstrap/providers.php`: Auth, CMS, Dashboard, Notification, Product and User.

`routes/web.php` is empty; `routes/api.php` only mounts the Auth module's API routes under `/api/v1`.

## Middleware

| Alias | Class | Purpose |
|-------|-------|---------|
| `check` | `App\Http\Middleware\CheckUser` | Applied to every authenticated admin, storefront and `/api/v1` group. Redirects (or returns JSON 403/423/404) unless `user.profile.status` is `active` |
| `role` | `Auth\Middleware\RoleMiddleware` | Role gate |
| `permission` | `Auth\Middleware\PermissionMiddleware` | Permission gate |
| `api.authenticate` | `Auth\Middleware\ApiAuthenticate` | API auth helper |

Standard groups: admin routes use `web, auth, verified, check` (CMS omits `verified`); authenticated storefront routes use `web, auth, check`; public storefront routes use `web` only.

## Shared Inertia Props

`HandleInertiaRequests::share()` provides on every page:

| Prop | Content |
|------|---------|
| `name` | `config('app.name')` |
| `auth.user` | Authenticated user with `profile` loaded |
| `auth.permissions` | Flat list of permission names via roles, plus synthetic `user-roles.access` when the user can manage roles |
| `auth.roles` | The user's role names |
| `sidebarOpen` | From the `sidebar_state` cookie |
| `categoryMenu` | Cached (1h) category menu: id, name, slug, image, is_featured (no sub-categories) |
| `configuration` | Cached (1h) site configuration + featured categories/products |

## Cross-Module Conventions

- **Uploads** — `uploadFile()`/`replaceFile()` store on the `public` disk under `config('misc.uploads.directories.{type}')`, named from a slug of the given name.
- **Audit columns** — the `defaultFields()` migration macro plus `bootModel()` (or observers) stamp `created_by`/`updated_by`/`deleted_by`; deleting also sets `is_archive`.
- **Cascade deletes** — handled in observers (`deleting`), not by DB foreign keys.
- **Prices** — products, consultations and services have no price; the storefront shows none and the cart tracks quantities only.

## Core Flows

```plaintext
Admin: categories ──► products (draft → … → published) ──► admin dashboard (counts, recent products)
Storefront: home / category menu ──► product list (search, category filters) ──► product detail
                                                                                         ├──► cart (client-side)
                                                                                         └──► WhatsApp contact
```

Notifications: email verification and welcome mail on sign-up, password-reset mail, and a test send from `/admin/notifications`.

## Frontend Structure

```plaintext
resources/js/
├── app.tsx             # Inertia bootstrap: page + layout resolution
├── actions/            # Wayfinder-generated controller action helpers
├── routes/             # Wayfinder-generated named route helpers
├── wayfinder/          # Wayfinder runtime
├── Stores/             # Global stores (sidebar.store.ts)
├── Core/
│   ├── Admin/          # components (Table, Pagination, Sidebar, Header, RichTextEditor, Timeline, …),
│   │                   # composables (usePermission, useDisclosure, …), navigation, utils
│   ├── Frontend/       # storefront Header/Footer/Sidebar/carousels, composables (useAddToCart,
│   │                   # useProductAction, usePermission), stores (useCartStore), utils (productLinks)
│   ├── Layouts/        # AdminLayout, AuthLayout, FrontendLayout
│   └── Shared/
│       ├── components/ # shadcn-style primitives (button, dialog, sheet, select, stepper, number-input, …)
│       ├── composables/# useAppearance, useFlashToast, useTwoFactorAuth, useWindowWidth, …
│       ├── types/
│       └── utils/      # chart.ts (Chart.js setup), rich-text.ts, format.ts, permission.ts
└── Modules/
    └── {Module}/
        ├── admin/      # components/, composables/, pages/, types/, index.ts
        └── frontend/   # same shape, for storefront pages
```

### Page resolution

Controllers render `Module/Section/area/Page` (e.g. `Product/Admin/products/Index`), which `app.tsx` resolves to `resources/js/Modules/Product/admin/pages/products/Index.tsx` (the section segment is lower-cased). Auth pages render `auth/*` and live in `Modules/Auth/frontend/pages/auth/`.

### Theme colors

The brand colors come from the logo: navy for primary and electric teal for accents.

- **Navy primary:** `data-theme-primary="navy"` is set on `<html>` (`resources/views/app.blade.php`) and on the storefront wrapper (`FrontendLayout`). Its ramp is defined in `resources/css/admin/colors.css`, with `primary-600` = `#01328a`, so buttons, links, focus rings and the sidebar follow `primary-*`.
- **Electric teal accent:** the `electric-*` utilities (`electric-500` = `#02bdbb`) cover gradients, badges and highlights. The admin `secondary` color (badges such as "Submitted") uses the same teal.
- **Amber** is kept only where it means something: featured stars, ratings, draft badges, warnings and the "fair" password strength.
- **Emails and error pages** (`resources/views/errors/`) use the same navy and teal values.

### Layouts

- `AuthLayout` — `auth/Login`, `auth/Register`, `auth/ForgotPassword`, `auth/ConfirmPassword`
- `FrontendLayout` — other `auth/*` pages and every page whose name contains `/Frontend/`
- `AdminLayout` — everything else

## Authentication Flow

### Web (React/Inertia)

```
User → Fortify (login / 2FA) → session → `check` middleware → Inertia pages
```

Post-login redirect is decided by `Auth\Http\Responses\LoginResponse` based on `user.type`: core users go to `/admin/dashboard/core`, everyone else to `/profile`.

### API

```
Client → Bearer token (Sanctum) → /api/... read endpoints
```

No endpoint issues tokens yet — see [06-api/authentication-api.md](../06-api/authentication-api.md).

## API Architecture

- Auth lookups under `/api/v1/`; module endpoints under `/api/`
- Sanctum token authentication (the product-category lookup is public)
- Eloquent API Resources for JSON responses
- All module endpoints are read-only
