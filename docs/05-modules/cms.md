# CMS Module

**Path:** `app/Modules/CMS/`

Site content and the public storefront shell: homepage sliders, client testimonials, the single global site `Configuration` record, the homepage, the About and Contact pages, and an admin error-log viewer. The storefront cart UI also lives in this module's frontend.

## Models

### `Slider`

Table: `sliders`

Fields: `title`, `description`, `image` (required), `is_active` (default true), `sort_order` (default 0), SEO fields (via `seoFields()`), `status`, plus `defaultFields()`.

Statuses: `SliderStatus` enum — `active`, `inactive`.

Scopes: `scopeActive()` (status = active), `scopeSearch($search)` (title/description), `scopeOrdered()` (by `sort_order` then `created_at` desc), `scopeWithoutArchived()`. Relationships: `creator()`, `updater()`.

The `image` accessor strips a leading `/` from the stored path.

### `Testimonial`

Table: `testimonials`

Fields: `name`, `designation`, `company`, `photo` (optional, stored under `uploads/testimonials`), `message`, `rating` (1–5, nullable), `sort_order` (default 0), plus `defaultFields()`.

Statuses: `TestimonialStatus` enum — `active`, `inactive`.

Scopes: `scopeActive()`, `scopeSearch($search)` (name/company/message), `scopeOrdered()`, `scopeWithoutArchived()`. Relationships: `creator()`, `updater()`. `TestimonialService::forceDelete()` also deletes the stored photo.

### `Configuration`

Global site configuration — a single settings record.

Table: `configurations`

Fields: `name`, `description`, `logo`, `favicon`, `website`, `email`, `phone`, `address`, `copyright`, `facebook`, `youtube`, `twitter`, `instagram`, `linkedin`, `pinterest`, `google_plus`, `status` (`ConfigurationStatus`: `active`, `inactive`), plus `defaultFields()`.

`socialLinks()` returns only the populated social URL fields. `logo` and `favicon` accessors strip a leading `/`. Scopes: `scopeActive()`, `scopeWithoutArchived()`.

`ConfigurationObserver` clears the `configuration` cache on create/update. The global `configuration()` helper (cached 1 hour) shares this record — plus up to 8 featured categories and 4 featured published products — with every Inertia page as the `configuration` prop.

### `ErrorLog`

Table: `error_logs`

Fields: `user_id` (nullable), `message`, `context` (JSON, nullable), `file`, `line`, `trace`, timestamps.

`ErrorLogService::log($message, $context, $exception)` stores a row against the signed-in user. If the write itself fails it falls back to the log file and returns `null`, so callers never crash.

## DTOs

| DTO | Description |
|-----|--------------|
| `SliderDTO` | Slider fields |
| `TestimonialDTO` | Testimonial fields |
| `ConfigurationDTO` | Configuration fields |

## Key Classes

| Class | Responsibility |
|-------|---------------|
| `SliderService` | Slider CRUD, `toggleActive` |
| `TestimonialService` | Testimonial CRUD with photo upload/replace, `toggleActive` |
| `ConfigurationService` | `getOrCreate()` the single record; `update()` replaces logo/favicon uploads (`uploads/configurations`) |
| `ErrorLogService` | Writes `error_logs` rows (see above) |
| `SliderRepository`, `TestimonialRepository`, `ConfigurationRepository`, `ErrorLogRepository` | DB queries |
| `CMSRepository` | Generic catalog-style repository (published/featured/related lookups); not used by the current controllers |

## Controllers

| Controller | Route Type | Purpose |
|------------|-----------|---------|
| `Admin/SliderController` | Admin | Slider CRUD + `toggleActive` |
| `Admin/TestimonialController` | Admin | Testimonial CRUD + `toggleActive` |
| `Admin/ConfigurationController` | Admin | Edit/update the single configuration record |
| `Admin/ErrorLogsController` | Admin | Paginated, searchable error-log list (sortable by `message`, `created_at`) |
| `Api/SliderApiController` | API | Slider list/detail (Sanctum) |
| `Api/ConfigurationApiController` | API | Configuration list/detail (Sanctum) |
| `Frontend/HomeController` | Web | Homepage payload: active sliders, active categories (no sub-categories), published products grouped by category, up to 12 featured published products |
| `Frontend/PageController` | Web | `about` (with live category count) and `contact` |

## Routes

### Admin (`Routes/admin.php` — `web`, `auth`, `check`; no `verified` requirement)

```
/admin/cms/sliders                              # admin.cms.sliders.* (full resource)
POST /admin/cms/sliders/{slider}/toggle-active  # admin.cms.sliders.toggle-active
/admin/cms/testimonials                                   # admin.cms.testimonials.* (full resource)
POST /admin/cms/testimonials/{testimonial}/toggle-active  # admin.cms.testimonials.toggle-active

GET  /admin/cms/configuration                   # admin.cms.configuration.edit
PUT  /admin/cms/configuration                   # admin.cms.configuration.update

GET  /admin/cms/error-logs                      # admin.cms.error-logs.index
```

### API (`Routes/api.php`, Sanctum)

```
GET /api/cms/sliders                         # api.cms.sliders.index
GET /api/cms/sliders/{slider}                # api.cms.sliders.show
GET /api/cms/configurations                  # api.cms.configurations.index
GET /api/cms/configurations/{configuration}  # api.cms.configurations.show
```

### Public (`Routes/web.php`)

```
GET /                   # cms.index — homepage
GET /about              # cms.about.index
GET /contact            # cms.contact.index
```

The compare and quotation pages were removed along with their routes, services, request classes and PDF views.

> **Known issue:** `Routes/web.php` still registers `/help`, `/privacy-policy`, `/return-refund-rules`, `/care` and `/terms-and-conditions`, but `PageController` has no methods for them, so these URLs return a 500.

## Permissions

`CmsPermission` enum values:

```
cms.slider.view          cms.slider.create         cms.slider.edit         cms.slider.delete
cms.testimonial.view     cms.testimonial.create    cms.testimonial.edit    cms.testimonial.delete
cms.configuration.view   cms.configuration.create  cms.configuration.edit  cms.configuration.delete
cms.error-log.view
```

## Policies

| Policy | Rules |
|--------|-------|
| `SliderPolicy` | `viewAny`/`view`: `cms.slider.view`; `create`; `update`/`toggleActive`: `cms.slider.edit`; `delete`/`restore`/`forceDelete`: `cms.slider.delete` |
| `TestimonialPolicy` | Same shape as `SliderPolicy`, using the `cms.testimonial.*` permissions |
| `ConfigurationPolicy` | `view`: `cms.configuration.view`; `update`: `cms.configuration.edit` |
| `ErrorLogPolicy` | `viewAny`: `cms.error-log.view` |

## Frontend

`resources/js/Modules/CMS/`

- `admin/pages/` — `sliders/` (`Index`, `Create`, `Show`, `Edit`), `testimonials/` (`Index`, `Create`, `Show`, `Edit`; one side-sheet `TestimonialForm` serves create and edit), `configurations/Edit`, `error-logs/`
- `frontend/pages/home/Index.tsx` — `HomePage` with `CategorySidebar`/`StickySidebar`, `FeaturedProducts`, `HighlightedCategoryProducts`, `YouMayLike`, `HomeQuotation`, `ServiceAdd`, `MobileServiceShortcuts`
- `frontend/pages/page/` — `about-us` and `contact-us` are served. `Help`, `privacy-policy`, `terms-conditions`, `return-refund` and `csr` pages remain but have no working route.
- `frontend/components/cart/` — `Cart`, `CartDrawer`, `CartItem`

### Cart

The cart is client-side only: a persisted Zustand store (`@/Core/Frontend/stores/useCartStore.ts`, localStorage key `IndustryBazar-cart`) that records its owner (`syncOwner`): a guest cart is adopted on sign-in, but once it belongs to a user, signing out (or a different account signing in) empties it. Each line keeps `product_id`, title, slug, image and quantity; there are no prices or totals.

> **Known issue:** the cart still shows Compare, Quotation, Inquiry and Order-request actions. They link to pages that no longer exist.
>
> **Known issue:** the About, Contact and Help pages still describe RFQs, inquiries and orders, and import `@/routes/inquiries`, `@/routes/orders`, `@/routes/order-requests` and `@/routes/rfqs`, which Wayfinder no longer generates. `tsc` reports these imports and the frontend build cannot resolve them until that copy is rewritten.

### Admin sidebar

The CMS menu lists Sliders, Testimonials, Configuration and Error Logs. Its Notifications item is commented out in `resources/js/Core/Admin/navigation/index.ts`; `/admin/notifications` still works when opened directly.
