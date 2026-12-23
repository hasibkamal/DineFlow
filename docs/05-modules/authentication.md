# Authentication Module

**Path:** `app/Modules/Auth/`

Handles user authentication (via Fortify), role/permission definitions and assignment, and the admin profile/security pages. See [04-core/authentication.md](../04-core/authentication.md) for architecture details and [04-core/role-permission-system.md](../04-core/role-permission-system.md) for RBAC reference.

## Key Classes

| Class | Responsibility |
|-------|---------------|
| `AuthService` | Login attempt, registration, password update orchestration |
| `RoleService` | Role CRUD and assignment |
| `PermissionService` | Permission CRUD and synchronization |
| `UserRepository` | User DB queries |
| `RoleRepository` | Role DB queries |
| `PermissionRepository` | Permission DB queries |

## Actions

| Action | Purpose |
|--------|---------|
| `AssignRoleAction` | Atomic role assignment to a user |

## Events

| Event | Listener |
|-------|----------|
| `UserLoggedIn` | `UpdateLastLogin` |
| `RoleAssigned` | — |

Registration sends a verification email (Notification module `SendVerificationNotification` → `SendVerificationNotificationListener`); verifying the email sends the welcome email (`SendWelcomeNotification` → `SendWelcomeNotificationListener`). Forgot-password sends `ResetPasswordNotification` (Notification module) synchronously through `User::sendPasswordResetNotification()`, so a mail failure surfaces in the request.

## Controllers

| Controller | Route Type | Purpose |
|------------|-----------|---------|
| `Admin/RoleController` | Admin | Role CRUD |
| `Admin/PermissionController` | Admin | Permission CRUD |
| `Admin/UserRoleController` | Admin | Assign roles to users |
| `Admin/ProfileController` | Admin | Authenticated user's profile edit/update (`authorize('profileEdit')`) and destroy (`authorize('forceDelete')`) |
| `Admin/SecurityController` | Admin | Password + two-factor authentication settings (`authorize('security')`) |
| `Api/RoleApiController` | API | Read-only role lookup |
| `Api/PermissionApiController` | API | Read-only permission lookup |
| `Frontend/LoginController` | Web | Credential verification for Fortify (`Fortify::authenticateUsing`) |
| `Frontend/RegisterController` | Web | User creation for Fortify (`Fortify::createUsersUsing`) |
| `Frontend/PasswordController` | Web | Password reset for Fortify (`Fortify::resetUserPasswordsUsing`) |

## Policies

| Policy | Abilities |
|--------|-----------|
| `RolePolicy` | Role CRUD (`role.*`), plus `assignmentScopeFor(User)` / `scopeAllowsTarget()` which decide whose roles an actor may manage |
| `PermissionPolicy` | Permission CRUD (`permission.*`) |
| `UserPolicy` | `viewAny`, `view`, `create`, `update`, `delete`, `restore`, `forceDelete`, `activate`, `deactivate`, `suspend` (`user.*`), `assign`/`assignRoles`/`assignRole` (delegates to `RolePolicy`'s scope), `security` (`user.security`), `profileEdit` (`user.profile.edit`) |

### Role assignment scope

`RolePolicy::assignmentScopeFor()` returns a `RoleAssignmentScopeDTO`:

| Actor role | Scope |
|------------|-------|
| Super Admin, Developer | Unrestricted |
| Manager | Admin and staff users; every role except Super Admin and Developer |
| Anyone else | No access (`null`) |

When a scope exists, `HandleInertiaRequests` adds a synthetic `user-roles.access` entry to the shared `auth.permissions` so the User Roles menu shows.

## Roles

`RolesEnum` defines the admin roles `Super Admin`, `Developer` and `Manager`, which get every permission (`config/rbac/admin.php`), and the staff role `Staff`, which gets only the permissions for the user's own account (`config/rbac/staff.php`).

Self-registration creates a pending `staff` account with no role (see [04-core/authentication.md](../04-core/authentication.md)).

## Frontend

`resources/js/Modules/Auth/`

- `admin/pages/` — `roles/` (Index, Create, Show, Edit), `permissions/` (Index, Create, Show, Edit), `user-roles/` (Index, Show, Edit), `profile/Edit`, `security/Edit`
- `frontend/pages/auth/` — `Login`, `Register`, `ForgotPassword`, `ResetPassword`, `ConfirmPassword`, `VerifyEmail`, `TwoFactorChallenge` (rendered by Fortify)
- `frontend/components/AuthCard.tsx` — `AuthCard` (the design's centred sign-in card: logo, title, subtitle, footer) and `PasswordField` (password input with a show/hide button). `Login` and `ConfirmPassword` use them; the other auth pages still use the older `AuthLayout` form style.

## Database

Tables managed by this module:

- `users` — admin and staff accounts (`type`: `admin` or `staff`, default `staff`) (migration only; the model lives at `app/Models/User.php`)
- `personal_access_tokens` — Sanctum tokens
- `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions` — Spatie RBAC tables (`roles` extended with a `type` column)

## Routes

```
/admin/roles        resource (index, create, store, show, edit, update, destroy)   (web, auth, verified, check)
/admin/permissions  resource (index, create, store, show, edit, update, destroy)   (web, auth, verified, check)
/admin/user-roles   index, show, edit, update                                     (web, auth, verified, check)

GET    /admin/profile   (profile.edit)     PATCH /admin/profile (profile.update)  (web, auth, check)
DELETE /admin/profile   (profile.destroy)                                         (web, auth, verified, check)
GET    /admin/security  (security.edit)    — also password.confirm               (web, auth, verified, check)
PUT    /admin/security  (security.update)  — throttle:6,1                        (web, auth, verified, check)

GET    /api/v1/roles           (auth:sanctum, check)
GET    /api/v1/permissions     (auth:sanctum, check)
```

`check` is the `App\Http\Middleware\CheckUser` alias — see [04-core/authentication.md](../04-core/authentication.md#account-status-check).

Fortify itself owns `/login`, `/register`, `/forgot-password`, `/reset-password/{token}`, `/two-factor-challenge`, and `/user/confirm-password` — there is no `Routes/web.php` in this module.
