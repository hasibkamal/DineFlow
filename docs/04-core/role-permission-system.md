# Role & Permission System

## Overview

RBAC is powered by Spatie Laravel Permission. Roles are defined centrally in `app/Modules/Auth/Enums/RolesEnum.php`; permissions are **decentralized** — each module owns a `{Module}Permission` enum, and `App\Modules\Auth\Enums\PermissionEnum::all()` aggregates them for seeding and lookups.

Policies are plain permission checks, except `UserProfilePolicy`, which also applies a user-type data scope (see [Data Scoping](#data-scoping)).

Every authenticated route group additionally runs the `check` middleware, which blocks users whose profile status is not `active` (see [authentication.md](authentication.md#account-status-check)).

## Roles

Only core roles exist. The `Role` model (`app/Modules/Auth/Models/Role.php`) extends Spatie's `Role` and adds a `type` column; `RolesEnum::type()` maps every role to `UserType::Core`.

| Role | Permissions |
|------|-------------|
| `Super Admin` | All (`PermissionEnum::all()`) |
| `Developer` | All |
| `Admin` | All |

`UserType` still has `company`, `customer` and `vendor` cases, but no roles are defined for them. Such users have no admin access and are sent to `/profile` after login.

### Who can assign roles

`RolePolicy::assignmentScopeFor()`:

| Actor | May assign |
|-------|-----------|
| Super Admin, Developer | Any role to any user |
| Admin | Core roles to Core users |
| Anyone else | Nothing |

## Permissions

Each module defines `app/Modules/{Module}/Enums/{Module}Permission.php` using `module.action` (or `module.sub-resource.action`) values. Case names are prefixed with the resource (`ProductCreate`, `TableEdit`). `web.*` permissions gate the self-service profile pages.

| Module | Permissions |
|--------|-------------|
| Auth (`AuthPermission`) | `role.{view,create,edit,delete}`, `permission.{view,create,edit,delete}` |
| CMS (`CmsPermission`) | `cms.table.{view,create,edit,delete}`, `cms.configuration.{view,create,edit,delete}` |
| Dashboard (`DashboardPermission`) | `dashboard.core.view` |
| Notification (`NotificationPermission`) | `notification.{view,send}` |
| Order (`OrderPermission`) | `order.{view,edit,delete}` |
| Product (`ProductPermission`) | `product.{view,create,edit,delete,view-all}`, `product.category.{view,create,edit,delete,view-all}` |
| User (`UserPermission`) | `user.{view,create,edit,delete,activate,deactivate,suspend,view-all,security}`, `user.profile.edit`, `web.user.profile.{view,edit}` |

## Data Scoping

Only `UserProfilePolicy` scopes by user type:

| Actor type | Users they can manage |
|------------|----------------------|
| Core | All |
| Company | Users with the same `profile.company_id` |
| Vendor | Users with the same `profile.vendor_id` |
| Customer | None |

In practice only core users hold `user.*` permissions, so only they reach this scope. The other policies (Product, Category, CMS, Order, Dashboard, Notification, Role, Permission) check permissions only. The Dashboard policy also requires a core user, and `OrderPolicy::create`, which gates the staff ordering screen, allows any core user without a permission.

## Role → Permission Assignment

Role → permission mappings live in `config/rbac/core.php`, consumed by `RolesAndPermissionsSeeder`:

```php
// config/rbac/core.php
return [
    RolesEnum::SuperAdmin->value => PermissionEnum::all(),
    RolesEnum::Admin->value => PermissionEnum::all(),
    RolesEnum::Developer->value => PermissionEnum::all(),
];
```

## Usage

### In Controllers

```php
$this->authorize('update', $product); // policy
```

### In Route Middleware

```php
Route::middleware('permission:product.create');
Route::middleware('role:Admin');
```

### In React

`auth.permissions` (and `auth.roles`) are shared on every Inertia request (`HandleInertiaRequests`). Use the `usePermission` composable:

```tsx
import { usePermission } from '@/Core/Admin/composables/usePermission';

const { can } = usePermission();

{can('product.edit') && <Button>Edit Product</Button>}
```

A synthetic `user-roles.access` entry is added for users who may assign roles (`RolePolicy::assignmentScopeFor()` returns a scope).

## Seeding

```bash
php artisan db:seed --class="App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder"
```

Creates all permissions (from every module's enum), creates the core roles, then syncs each role's permissions from `config/rbac/core.php`.

When adding a module permission enum, register it in `PermissionEnum::all()` and map it to roles in `config/rbac/core.php`.

## Removed permissions

The draft product, brand, department and `product.subcategory.*` permissions are no longer defined, so a database rebuilt with `php artisan migrate:fresh --seed` never has them. One cleanup migration remains for existing databases:

| Migration | Removes |
|-----------|---------|
| `Auth/…/2026_12_18_130000_remove_non_core_dashboard_permissions` | Vendor, company and customer dashboard permissions |
