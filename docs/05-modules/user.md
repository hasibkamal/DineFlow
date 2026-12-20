# User Module

**Path:** `app/Modules/User/`

Manages extended user profile data beyond the core `User` model (`app/Models/User.php`), admin user management (create/edit/activate/deactivate/suspend/delete), and the self-service profile and account-status pages. Core users (restaurant staff and managers) are managed here; non-core users land on `/profile` after login.

## Enums

| Enum | Values | Purpose |
|------|--------|---------|
| `UserType` | `core`, `company`, `customer`, `vendor` | Cast on `users.type`; drives role grouping (`RolesEnum::forType()`), post-login redirects and the user policy's data scope. Only `core` has roles defined; the Company, Vendor and Customer modules have been removed |
| `UserStatus` | `active`, `inactive`, `suspended`, `pending` | Cast on `user_profiles.status`; enforced on every authenticated request by the `check` middleware |
| `UserPermission` | see [Permissions](#permissions) | |

All enums expose `label()` and `options()` (`list<{value, label}>`) for frontend selects.

## Model

### `UserProfile`

Table: `user_profiles`

| Column | Type | Notes |
|--------|------|-------|
| `user_id` | integer | indexed → users.id |
| `customer_id` / `company_id` / `vendor_id` | integer | nullable, indexed. Legacy columns: the Company, Vendor and Customer modules are gone, so nothing sets them (not the admin forms, self-registration or the self-service profile update); `UserProfilePolicy` still reads `company_id`/`vendor_id` for its scope |
| `designation`, `code` | string | nullable |
| `alternative_email`, `alternative_phone` | string | nullable |
| `dob` | date | nullable, cast `date:Y-m-d` |
| `blood_group` | string(10) | nullable |
| `nid`, `passport`, `birth_certificate`, `tin` | string | nullable identity documents |
| `photo` | string | nullable; stored under `uploads/user_profiles` |
| `address` | text | nullable |
| `post_code` | string(20) | nullable |
| `country`, `division`, `city`, `area`, `zone` | string(100) | nullable |
| `preferred_language` | string(10) | default `en` |
| `remarks` | text | nullable; stores the deactivation/suspension reason |
| `last_login_at`, `last_login_ip` | datetime / string(45) | nullable |
| `status` … `deleted_at` | | via `defaultFields()`; `status` cast to `UserStatus` |

#### Relationships

```php
$profile->user()     // BelongsTo → User
```

The inverse is `User::profile()` (HasOne). `HandleInertiaRequests` loads it on every request so `auth.user.profile` is available to the frontend.

#### Scopes

`scopeType`, `scopeSearch`, `scopeByCountry`, `scopeByCity`, `scopeWithoutArchived`.

## Key Classes

| Class | Responsibility |
|-------|---------------|
| `UserProfileService` | User + profile lifecycle in DB transactions |
| `UserProfileRepository` | `paginate` (sourced from `users`, filterable by `search`/`type`), `findById`, CRUD, `bulkDelete` |

### `UserProfileService` Methods

| Method | Description |
|--------|-------------|
| `create(UserProfileDTO, ?UploadedFile $photo)` | Creates the `User` (type, name, email, phone, hashed password; marks the email verified when requested), then the `UserProfile` (status defaults to `active`) |
| `update(UserProfile, UserProfileDTO, ?UploadedFile $photo)` | Updates the `User` (password only when filled) and profile; replaces the photo when uploaded |
| `delete(UserProfile)` | Soft-deletes the profile |
| `deleteUser(User)` | Admin delete entry point — deletes the profile (if any) and the `User` itself |
| `activate(User)` | Profile status → `active` |
| `deactivate(User, string $remarks)` | Profile status → `inactive`, stores reason in `remarks` |
| `suspend(User, string $remarks)` | Profile status → `suspended`, stores reason in `remarks` |
| `restore` / `forceDelete` | Soft-delete lifecycle |

## Controllers

| Controller | Route Type | Purpose |
|------------|-----------|---------|
| `Admin/UserProfileController` | Admin | Users list/create/show/edit/update; delete, activate, deactivate, suspend (keyed by `User`, authorized via the Auth module's `UserPolicy`) |
| `Api/UserProfileApiController` | API | Read endpoints |
| `Frontend/UserProfileController` | Web | Self-service profile, edit profile, change password (via `AuthService`), and the account-status landing pages |

## Policies

`UserProfilePolicy` pairs `user.*` permissions with a user-type data scope:

| Actor type | Scope |
|------------|-------|
| Core | All users |
| Company | Users whose profile `company_id` matches the actor's (actor must have a `company_id`) |
| Vendor | Users whose profile `vendor_id` matches the actor's (actor must have a `vendor_id`) |
| Customer | None |

| Ability | Permission |
|---------|-----------|
| `viewAny` | `user.view` or `user.view-all` |
| `view` | `user.view` |
| `create` | `user.create` |
| `update`, `activate`, `deactivate`, `suspend` | `user.edit` |
| `delete`, `deleteAny` (bulk), `restore`, `forceDelete` | `user.delete` |

Actions routed with a `{user}` (`User`) binding — `destroy`, `activate`, `deactivate`, `suspend` — are authorized by `App\Modules\Auth\Policies\UserPolicy` instead, which checks `user.delete`, `user.activate`, `user.deactivate`, `user.suspend` respectively.

## Permissions

The `UserPermission` enum:

```
user.view              user.create
user.edit              user.delete
user.activate          user.deactivate
user.suspend           user.view-all
user.security          user.profile.edit
web.user.profile.view  web.user.profile.edit
```

`user.security` gates the admin Security page and `user.profile.edit` the admin Profile page (both in the Auth module).

## Routes

### Admin (`Routes/admin.php` — `web`, `auth`, `verified`, `check`)

Route names are **not** `admin.`-prefixed (they use bare `users.*`, unlike most other modules):

```
GET    /admin/users                        users.index
GET    /admin/users/create                 users.create
POST   /admin/users                        users.store
GET    /admin/users/{userProfile}          users.show
GET    /admin/users/{userProfile}/edit     users.edit
PUT    /admin/users/{userProfile}          users.update
DELETE /admin/users/{user}                 users.destroy
POST   /admin/users/{user}/activate        users.activate
POST   /admin/users/{user}/deactivate      users.deactivate     # requires remarks
POST   /admin/users/{user}/suspend         users.suspend        # requires remarks
```

### Frontend (`Routes/web.php`)

```
GET    /pending                                pending          (public)
GET    /inactive                               inactive         (public)
GET    /suspended                              suspended        (public)
GET    /not-found                              not-found        (public)
GET    /profile                                profile          (auth, verified)
GET    /edit-profile,    PUT /edit-profile     edit-profile     (auth, verified)
GET    /change-password, PUT /change-password  change-password  (auth, verified)
```

The four public pages are where the `check` middleware redirects users whose profile is not `active` (see [04-core/authentication.md](../04-core/authentication.md#account-status-check)).

### API (`Routes/api.php`, Sanctum)

```
GET    /api/users               (auth:sanctum)
GET    /api/users/{user}        (auth:sanctum)
```

## Frontend

`resources/js/Modules/User/`

- `admin/pages/users/`: `Index`, `Create`, `Show`, `Edit`.
  - **Users list:** one row per user (avatar initial, name, role, status). "Add user" and the row's edit action open `UserForm` in a dialog.
  - **`UserForm`** (`components/users/UserForm.tsx`): name, email, user type and password. When editing, the password is optional and the old one is kept when it is left empty. Profile details the form doesn't show (designation, documents, address, phone and so on) are kept: `UserProfileController::update` merges the stored values before saving.
  - **User page** (`Show`): one card with the avatar, name, roles, status pill and a short list (email, phone, user type, roles, last sign-in, date added). The actions are:
    - **Edit:** opens `UserForm` in a dialog.
    - **Change password:** opens `ChangePasswordForm`, with the new password entered twice.
    - **Activate, deactivate or suspend:** shown as the status allows, for core admins and not on their own account. Deactivating or suspending asks for a reason.
- `frontend/pages/users/`: `Profile`, `edit-profile`, `change-password`, `Pending`, `Inactive`, `Suspended`, `NotFound`. The staff screen's Settings page uses `PUT /change-password` for password changes.
- `frontend/pages/users/` — `Profile`, `edit-profile`, `change-password`, `Pending`, `Inactive`, `Suspended`, `NotFound`

## Database

- `Database/Factories/UserProfileFactory.php`
- `Database/Seeders/UserSeeder.php` — seeds the users in `config/defaults/users.php` with their roles and profiles.
- `Database/Seeders/UserProfileSeeder.php`
