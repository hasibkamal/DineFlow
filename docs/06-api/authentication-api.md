# API Reference

## Route Prefixes

There are two distinct URL patterns:

| Routes | Prefix | How loaded |
|--------|--------|------------|
| Auth (roles/permissions lookup) | `/api/v1/` | `routes/api.php` with `prefix('v1')`, requiring `App\Modules\Auth\Routes\api.php` |
| All other modules | `/api/` | Each module's own `Routes/api.php`, loaded directly by that module's `ServiceProvider::boot()` via `loadRoutesFrom()` — independent of `routes/api.php` |

All API routes require `Authorization: Bearer {token}` (`auth:sanctum`) except the public product-category lookup noted below.

---

## No Token-Issuing Endpoint

**There is currently no API login/register endpoint.** Authentication is Fortify session-based only (see [04-core/authentication.md](../04-core/authentication.md)); Sanctum (`personal_access_tokens`) is installed and every `auth:sanctum` route below expects a valid bearer token, but nothing in the codebase calls `$user->createToken()` to issue one. Treat the endpoints below as requiring a token obtained out-of-band (e.g. created manually) until a token-issuance flow is added.

---

## Auth Endpoints

Base: `/api/v1/`

```
GET    /api/v1/roles          (auth:sanctum, check)   # role lookup, for dropdowns elsewhere in the app
GET    /api/v1/permissions    (auth:sanctum, check)   # permission lookup
```

The `check` middleware (`CheckUser`) rejects tokens whose user profile is not `active`:

```json
{ "message": "Your account is pending activation. Please contact support." }
```

HTTP 403 (pending/inactive), 423 (suspended) or 404 (no profile). Module `/api/*` routes do not apply `check`.

---

## Module Endpoints

Base: `/api/` (no version prefix). All endpoints are read-only.

| Module | Endpoints | Auth |
|--------|-----------|------|
| Products | `GET /api/products`, `GET /api/products/{product}` | `auth:sanctum` |
| Product Categories | `GET /api/product-categories` | public (`api` only — used for admin/frontend dropdowns) |
| Users | `GET /api/users`, `GET /api/users/{user}` | `auth:sanctum` |
| CMS Sliders | `GET /api/cms/sliders`, `GET /api/cms/sliders/{slider}` | `auth:sanctum` |
| CMS Configurations | `GET /api/cms/configurations`, `GET /api/cms/configurations/{configuration}` | `auth:sanctum` |
| Notification channels | `GET /api/notifications/channels` | `auth:sanctum` |

Dashboard has no API routes. Route names follow `api.{resource}.{action}`. Responses go through `Api/{Resource}` Eloquent API Resources.

---

## Error Responses

```json
{ "message": "Unauthenticated." }
```

HTTP 401 — missing or invalid token.

```json
{ "message": "This action is unauthorized." }
```

HTTP 403 — authenticated but lacking required permission.
