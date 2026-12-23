# Authentication Architecture

## Overview

Authentication lives at `app/Modules/Auth/`. It serves as the foundational module for all auth concerns — session-based web auth (Fortify), Sanctum-protected read APIs, and RBAC (Spatie Permission).

## Stack

| Concern | Technology |
|---|---|
| Web Authentication | Laravel Fortify |
| API Authentication | Laravel Sanctum |
| RBAC | Spatie Permission |
| Frontend | React + Inertia.js |

## Module Location

```plaintext
app/Modules/Auth/
├── Actions/
│   └── AssignRoleAction.php
├── Controllers/
│   ├── Admin/
│   │   ├── PermissionController.php
│   │   ├── ProfileController.php
│   │   ├── RoleController.php
│   │   ├── SecurityController.php
│   │   └── UserRoleController.php
│   ├── Api/
│   │   ├── PermissionApiController.php
│   │   └── RoleApiController.php
│   └── Frontend/
│       ├── LoginController.php
│       ├── PasswordController.php
│       └── RegisterController.php
├── DTOs/
│   ├── LoginDTO.php
│   ├── PermissionDTO.php
│   ├── ProfileDTO.php
│   ├── RegisterDTO.php
│   ├── RoleAssignmentScopeDTO.php
│   └── RoleDTO.php
├── Enums/
│   ├── AuthPermission.php     # role.*, permission.* (Super Admin only)
│   ├── PermissionEnum.php     # aggregates every module's permission enum
│   └── RolesEnum.php          # core roles: Super Admin, Developer, Admin
├── Events/
│   ├── RoleAssigned.php
│   └── UserLoggedIn.php
├── Listeners/
│   └── UpdateLastLogin.php
├── Middleware/
│   ├── ApiAuthenticate.php
│   ├── PermissionMiddleware.php
│   └── RoleMiddleware.php
├── Models/
│   ├── Permission.php         # extends Spatie's Permission model
│   └── Role.php               # extends Spatie's Role model, adds `type` (UserType)
├── Policies/
│   ├── PermissionPolicy.php
│   ├── RolePolicy.php
│   └── UserPolicy.php
├── Providers/
│   ├── AuthServiceProvider.php     # migrations, admin routes, policy bindings
│   └── FortifyServiceProvider.php  # Fortify actions/views/rate limiting
├── Repositories/
│   ├── PermissionRepository.php
│   ├── RoleRepository.php
│   └── UserRepository.php
├── Routes/
│   ├── admin.php   # roles/permissions/user-roles CRUD + profile + security (session auth)
│   └── api.php      # read-only roles/permissions lookups (Sanctum)
├── Services/
│   ├── AuthService.php
│   ├── PermissionService.php
│   └── RoleService.php
└── Traits/
    ├── HasPermissions.php
    ├── PasswordValidationRules.php
    └── ProfileValidationRules.php
```

There is no `Routes/web.php` in this module — public login/register/password-reset pages are owned by Fortify itself (see below); this module only supplies the Inertia views and the credential-verification/user-creation callbacks Fortify calls into.

## Authentication Flows

### Web (Session-based)

Fortify owns the `/login`, `/register`, `/forgot-password`, `/reset-password`, `/email/verify`, `/two-factor-challenge`, and `/user/confirm-password` routes and their controllers. `FortifyServiceProvider` (in this module) wires Fortify to app-specific behavior:

- `Fortify::authenticateUsing()` → `LoginController::authenticate()` → `AuthService::attemptLogin()`
- `Fortify::createUsersUsing()` → `RegisterController::create()` → `AuthService::register()`
- `Fortify::resetUserPasswordsUsing()` → `PasswordController`
- Login/register views render Inertia pages (`auth/Login`, `auth/Register`, etc.)
- `LoginResponse` (implements Fortify's `LoginResponseContract`) redirects post-login based on `$user->type` (`UserType::Admin` → `admin.dashboard.core`; `UserType::Staff` → `cms.tables.index`, the staff screen), honoring an intended URL captured from a `redirectUrl` query param
- Two-factor authentication is enabled via Fortify's built-in feature (`Features::twoFactorAuthentication()`); managed from the admin Security page (`SecurityController`)

```php
Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {
    Route::get('/admin/dashboard', [DashboardController::class, 'index'])
        ->name('admin.dashboard.core');
});
```

Public registration creates `staff` accounts only. `RegisterRequest` accepts no other `type` (in particular, nobody can register as an admin), and `AuthService::register()` assigns no role. New accounts start `pending`, so they cannot use the staff screen until an admin activates them.

### Account Status Check

`App\Http\Middleware\CheckUser` (aliased `check` in `bootstrap/app.php`) is applied to every authenticated admin, staff screen and `/api/v1` route group. It reads `$user->profile->status` (`UserStatus`) and only lets `active` users through:

| Profile status | JSON response | Web redirect |
|----------------|---------------|--------------|
| `pending` | 403 | `/pending` |
| `inactive` | 403 | `/inactive` |
| `suspended` | 423 | `/suspended` |
| no profile / unknown | 404 | `/not-found` |

The four landing pages are served by the User module's `Frontend/UserProfileController` (`pending`, `inactive`, `suspended`, `notFound`) without auth.

### API (Bearer Token)

Sanctum is installed and `personal_access_tokens` exists, but **no API endpoint currently issues tokens** — there is no `/api/.../login` or `/register` route. `auth:sanctum`-protected routes (Auth's `/api/v1/roles`, `/api/v1/permissions`, and the module read APIs, e.g. `/api/products`) expect a token to already exist. Web auth (Fortify session) is the only implemented login flow today.

## API Endpoints

Auth's own API surface (`app/Modules/Auth/Routes/api.php`, mounted under `routes/api.php`'s `prefix('v1')`), read-only, for populating dropdowns elsewhere in the app:

```
GET    /api/v1/roles          (auth:sanctum, check)
GET    /api/v1/permissions    (auth:sanctum, check)
```

See [06-api/authentication-api.md](../06-api/authentication-api.md) for the full API reference, including every module's read endpoints.

## Web Endpoints

```
GET    /login, /register, /forgot-password, /reset-password/{token},
       /email/verify, /two-factor-challenge, /user/confirm-password   # Fortify-owned

GET    /admin/roles, /admin/permissions, /admin/user-roles            # RBAC admin (auth, verified, check)
GET    /admin/profile          PATCH /admin/profile                   # profile edit/update (auth, check; user.profile.edit)
DELETE /admin/profile                                                 # account deletion (auth, verified, check)
GET    /admin/security         PUT  /admin/security                   # 2FA + password (auth, verified, check; user.security)
```

## User Model

The `User` model is shared at `app/Models/User.php`. Never create a User model inside a module.

## Seeding

```bash
php artisan db:seed --class="App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder"
```

Creates every permission from `PermissionEnum::all()` (each module's own permission enum), the roles from `RolesEnum` with their types, and syncs role → permission assignments from `config/rbac/admin.php` and `config/rbac/staff.php`.

See [04-core/role-permission-system.md](role-permission-system.md) for the full RBAC reference.
