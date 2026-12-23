# Folder Structure Standards

## Backend

```plaintext
app/
├── Helpers/                # Global helper functions (utility.php)
├── Http/
│   ├── Controllers/        # Base Controller only
│   └── Middleware/         # CheckUser (`check`), HandleInertiaRequests
├── Models/                 # Shared models (User)
├── Providers/              # AppServiceProvider, EventServiceProvider
└── Modules/                # All business modules
```

## Module Structure

Every module must follow:

```plaintext
ModuleName/
├── Controllers/
│   ├── Admin/              # Admin panel controllers
│   ├── Api/                # API controllers
│   └── Frontend/           # Public-facing controllers
├── Database/
│   ├── Factories/          # Model factories
│   ├── migrations/         # Module migrations
│   └── Seeders/            # Database seeders
├── DTOs/                   # Data Transfer Objects (readonly classes)
├── Enums/                  # {Module}Permission + status/type enums
├── Http/
│   ├── Requests/
│   │   ├── Admin/
│   │   ├── Api/
│   │   └── Frontend/
│   └── Resources/
│       ├── Admin/
│       ├── Api/
│       └── Frontend/
├── Models/                 # Eloquent models
├── Observers/              # Slug generation, cascade deletes, cache invalidation
├── Policies/               # Authorization policies
├── Providers/              # Module service provider
├── Repositories/           # Database query abstraction
├── Routes/
│   ├── admin.php
│   ├── api.php
│   └── web.php
└── Services/               # Business logic
```

Optional directories (only when needed):

```plaintext
├── Actions/            # Single-purpose action classes (Auth)
├── Events/             # Domain events (Auth)
├── Listeners/          # Event listeners (Auth)
├── Traits/             # Shared behavior (Auth)
├── Middleware/         # Module-specific middleware (Auth)
├── Imports/            # Maatwebsite Excel imports (Product)
└── Resources/views/    # Blade views, e.g. emails/ templates (Notification)
```

## Frontend Structure

The frontend mirrors the backend's module layout.

```plaintext
resources/js/
├── app.tsx             # Inertia bootstrap (page + layout resolution)
├── actions/            # Wayfinder-generated controller action helpers
├── routes/             # Wayfinder-generated named route helpers
├── wayfinder/          # Wayfinder runtime
├── Core/               # Shared frontend infrastructure
│   ├── Admin/          # Admin-only components (Form kit, GripIcon, …), composables (useDragSort, …), navigation, utils
│   ├── Frontend/       # Shared pieces for non-admin pages (FrontendLayout header and footer)
│   ├── Layouts/        # AdminLayout, AuthLayout, FrontendLayout
│   └── Shared/
│       ├── components/ # Shared UI primitives (button, dialog, input, number-input, two-factor modal, …)
│       ├── composables/
│       ├── types/
│       └── utils/      # permission.ts, utils.ts (cn)
└── Modules/            # Feature modules
    └── {ModuleName}/
        ├── admin/      # Admin audience
        │   ├── components/{area}/   # Module-specific UI components, grouped by area (e.g. products/)
        │   ├── composables/{area}/  # Module-specific hooks
        │   ├── pages/{area}/        # Inertia page components (Index, Create, Show, Edit, …)
        │   └── types/{area}/        # TypeScript interfaces
        └── frontend/   # Staff ordering screen and account pages, same shape
```

An Inertia page named `Product/Admin/products/Show` resolves to `Modules/Product/admin/pages/products/Show.tsx`.

Modules have no barrel `index.ts`; import the file you need directly:

```ts
import type { Product } from '@/Modules/Product/frontend/types/products/product';
```

## Key Rules

- The shared `User` model lives at `app/Models/User.php` — never duplicate it inside a module.
- Each module's `ServiceProvider` is responsible for registering its own bindings and routes.
- Route files are separated by audience: `admin.php` (session auth + `check`), `api.php` (Sanctum), `web.php` (staff screen and account pages: `auth` + `check`, or public).
- Each module's `ServiceProvider` also registers its policies (`Gate::policy()`), observers and view namespace.
- New classes belong inside their owning module's directory, not in a shared top-level `app/` location.
- Each module's `Database/` directory contains `Factories/`, `Seeders/`, and `migrations/` subdirectories.
- Import module files by their full path. Don't add barrel `index.ts` files: they hide unused exports from the dead-code checks.
- Shared behaviour belongs in `Core/` (for example `useDragSort` and `GripIcon` for drag-to-sort lists, used by categories and products).
