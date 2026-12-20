# Product Module

**Path:** `app/Modules/Product/`

Manages the product catalog: products, categories (a single level, no sub-categories), and the public storefront listing/detail pages. Products have no variants and no price (no price, currency or price-range columns).

## Models

### `Product`

Table: `products`

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint | PK |
| `category_id` | bigint | nullable, indexed |
| `name` | string | |
| `slug` | string | unique, indexed |
| `description` | longtext | nullable |
| `specifications` | longtext | nullable; rich text HTML (there is no `attributes` / key-features column) |
| `image` | string | nullable; the product's single image, stored under `uploads/products` (there is no `product_images` table or gallery) |
| `sort_order` | unsigned int | nullable |
| `is_featured` | boolean | default false |
| `published_at`, `published_by` | datetime / bigint | nullable |
| SEO fields | — | via `seoFields()` macro: `seo_meta_title`, `seo_meta_keywords`, `seo_meta_description`, `seo_canonical_url`, `seo_og_title`, `seo_og_description`, `seo_og_image` |
| `status`, `is_archive`, `created_by`, `updated_by`, `deleted_by` | — | via `defaultFields()` macro |
| timestamps + `deleted_at` | — | soft delete |

#### Statuses

The `status` column uses the `ProductStatus` enum: `draft`, `submitted`, `published`, `inactive`. Only `submitted` and `inactive` products can be published from the admin.

#### Relationships

```php
$product->category()        // BelongsTo → ProductCategory
$product->creator()         // BelongsTo → User
$product->updater()         // BelongsTo → User
$product->publishedBy()     // BelongsTo → User
```

#### Scopes

| Scope | Description |
|-------|-------------|
| `scopeStatus($status)` | Filter by status |
| `scopeFeatured()` | `is_featured = true` |
| `scopeSearch($search)` | Matches name |
| `scopeByCategory($id)` | Filter by category |
| `scopeWithoutArchived()` | Excludes archived rows |

---

### `ProductCategory`

Table: `product_categories`. A single-level list; products belong directly to a category.

Fields: `name`, `slug`, `image`, `description`, `is_featured`, `sort_order`, SEO fields, `status` (`ProductCategoryStatus`: `active`/`inactive`), soft deletes.

Relationship: `products()`.

Scopes: `scopeActive()`, `scopeFeatured()`, `scopeSorted()` (by `sort_order`), `scopeWithoutArchived()`.

The `image` accessor strips a leading `/` from the stored path.

---

### `Consultation`

Table: `consultations`. A consultation service listed by the admin, built the same way as a product (no image gallery: one `image`).

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint | PK |
| `name` | string | |
| `slug` | string | unique, indexed; generated from `name` by `ConsultationObserver` |
| `description` | longtext | nullable (rich text) |
| `image` | string | nullable; stored under `uploads/consultations` |
| `sort_order` | unsigned int | nullable |
| `is_featured` | boolean | default false |
| `published_at`, `published_by` | datetime / bigint | nullable; stamped when the consultation is published |
| SEO fields | — | via `seoFields()` |
| `status`, `is_archive`, `created_by`, `updated_by`, `deleted_by` | — | via `defaultFields()`; `status` cast to `ConsultationStatus` (`draft`, `submitted`, `published`, `inactive`) |
| timestamps + `deleted_at` | — | soft delete |

Consultations have no category. Relationships: `creator()`, `updater()`, `publishedBy()`. Scopes: `status()`, `featured()`, `search()` (name), `withoutArchived()`.

`ConsultationService` handles create/update (image and OG image uploads, publish stamp), delete/forceDelete/restore, `publish()` and `toggleFeatured()`; `ConsultationRepository` paginates with search/status/featured filters and a sort whitelist, and returns per-status `stats`. Force deleting a consultation removes its stored images.

### `Service`

Table: `services`. A service listed by the admin, built the same way as a product (no image gallery: one `image`).

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint | PK |
| `name` | string | |
| `slug` | string | unique, indexed; generated from `name` by `ServiceObserver` |
| `description` | longtext | nullable (rich text) |
| `image` | string | nullable; stored under `uploads/services` |
| `sort_order` | unsigned int | nullable |
| `is_featured` | boolean | default false |
| `published_at`, `published_by` | datetime / bigint | nullable; stamped when the service is published |
| SEO fields | — | via `seoFields()` |
| `status`, `is_archive`, `created_by`, `updated_by`, `deleted_by` | — | via `defaultFields()`; `status` cast to `ServiceStatus` (`draft`, `submitted`, `published`, `inactive`) |
| timestamps + `deleted_at` | — | soft delete |

Services have no category. Relationships: `creator()`, `updater()`, `publishedBy()`. Scopes: `status()`, `featured()`, `search()` (name), `withoutArchived()`.

`ServiceService` handles create/update (image and OG image uploads, publish stamp), delete/forceDelete/restore, `publish()` and `toggleFeatured()`; `ServiceRepository` paginates with search/status/featured filters and a sort whitelist, and returns per-status `stats`. Force deleting a service removes its stored images.

## Enums

| Enum | Values |
|------|--------|
| `ProductStatus` | `draft`, `submitted`, `published`, `inactive` |
| `ProductCategoryStatus` | `active`, `inactive` |

## DTOs

| DTO | Description |
|-----|--------------|
| `ProductDTO` | Product fields (the image and OG image files are passed to `ProductService` separately); `fromArray()` / `toArray()` |
| `ProductCategoryDTO` | Category fields |

## Key Classes

| Class | Responsibility |
|-------|---------------|
| `ProductService` | Product create/update (uploads or replaces the single `image` and the OG image), delete/forceDelete/restore, publish, archive (→ `inactive`), toggleFeatured |
| `ProductCategoryService` | Category CRUD |
| `ProductRepository` | Also `getPublished`, `getFeatured`, `getRelated`, `stats`; `paginate()` whitelists sort columns (`id`, `name`, `sort_order`, `status`, `created_at`) and falls back to `id` |
| `ProductCategoryRepository` | DB queries with search/filter scopes |

### `ProductService` Methods

| Method | Description |
|--------|-------------|
| `create(dto, ogImageFile?, imageRows?)` | Creates the record; uploads the OG image if provided |
| `update(model, dto, ogImageFile?, imageRows?)` | Updates; replaces the OG image only if a new one is provided |
| `delete(model)` / `forceDelete(model)` / `restore(model)` | Soft delete / permanent delete / restore |
| `publish(product)` | Sets `status = published` |
| `archive(product)` | Sets `status = inactive` |
| `toggleFeatured(model)` | Flips `is_featured` |

## Observers

| Observer | Behaviour |
|----------|-----------|
| `ProductObserver` | Generates/regenerates `slug` from `name` (`generateSlug()`); on `forceDeleted` removes the stored image and OG image; clears the `configuration` cache on create/update |
| `ProductCategoryObserver` | Slug handling; cascades delete to products; clears `web_menu` + `configuration` |

> **Known issue:** the observers forget a `web_menu` cache key, but the `categoryMenu()` helper caches under `category_menu` (1 hour). Menu changes therefore only appear after that key expires or the cache is cleared.

## Controllers

| Controller | Route Type | Purpose |
|------------|-----------|---------|
| `Admin/ProductController` | Admin | Product CRUD, `toggleFeatured`, `publish`; `show` loads the category; `store`/`update` upload or replace the single `image` (as consultations do) |
| `Admin/ProductCategoryController` | Admin | Category CRUD |
| `Api/ProductApiController` | API | Product list/detail (Sanctum) |
| `Api/ProductCategoryApiController` | API | Public read-only category list |
| `Frontend/ProductController` | Web | Public product listing/detail |

### Storefront listing (`products.index`)

Filters (all optional, by slug): `search`, `category`; sorting whitelisted to `sort_order`, `name`, `created_at` (`asc`/`desc`); `per_page` default 12. Only `published` products are listed. Props include the filter echo and categories for the sidebar.

`products.show` 404s unless the product is `published`; it loads the category plus up to 6 related products. The detail page offers add-to-cart and WhatsApp contact; there are no inquiry or order-request buttons.

## Admin Routes

```
GET    /admin/products                                # index (admin.products.index)
GET    /admin/products/create                          # create (admin.products.create)
POST   /admin/products                                 # store (admin.products.store)
GET    /admin/products/{product}                       # show (admin.products.show)
GET    /admin/products/{product}/edit                  # edit (admin.products.edit)
PUT    /admin/products/{product}                       # update (admin.products.update)
DELETE /admin/products/{product}                       # destroy (admin.products.destroy)
POST   /admin/products/{product}/toggle-featured       # (admin.products.toggle-featured)
POST   /admin/products/{product}/publish               # (admin.products.publish) — submitted or inactive products only

# Full resourceful CRUD (index/create/store/show/edit/update/destroy) at:
/admin/product-categories       # admin.product-categories.*
/admin/consultations            # admin.consultations.*
/admin/services                 # admin.services.*

POST   /admin/consultations/{consultation}/toggle-featured   # (admin.consultations.toggle-featured)
POST   /admin/consultations/{consultation}/publish           # (admin.consultations.publish) — submitted or inactive only
POST   /admin/services/{service}/toggle-featured             # (admin.services.toggle-featured)
POST   /admin/services/{service}/publish                     # (admin.services.publish) — submitted or inactive only
```

All routes require `web`, `auth`, `verified`, `check` middleware.

## API Routes

```
# Public — no auth (used by admin dropdowns and the storefront)
GET /api/product-categories

# Protected — Sanctum
GET /api/products
GET /api/products/{product}
```

## Public (Frontend) Routes

```
GET /products              # products.index
GET /products/{product:slug}  # products.show — resolved by slug
```

## Route Files

- `Routes/admin.php` — admin CRUD for products and categories (session auth)
- `Routes/api.php` — public lookup endpoints + Sanctum-protected product list/detail
- `Routes/web.php` — public product listing and detail (slug-bound)

## Permissions

`ProductPermission` enum values:

```
product.view            product.create           product.edit            product.delete
product.publish         product.view-all

product.category.view      product.category.create      product.category.edit
product.category.delete    product.category.view-all

product.consultation.view      product.consultation.create    product.consultation.edit
product.consultation.delete    product.consultation.publish   product.consultation.view-all

product.service.view      product.service.create    product.service.edit
product.service.delete    product.service.publish   product.service.view-all
```

Enum cases are prefixed (`ProductView`, `ProductCategoryCreate`, …).

## Policies

All Product policies are plain permission checks (no user-type data scope):

| Policy | Rules |
|--------|-------|
| `ProductPolicy` | `viewAny`: `product.view` or `product.view-all`; `view`: `product.view`; `create`/`update`/`delete`/`restore`/`forceDelete`: matching `product.*`; `publish`: `product.publish`; `toggleFeatured`: `product.edit` |
| `ProductCategoryPolicy` | `viewAny`/`view`/`create`/`update`/`delete` against the `product.category.*` permissions |
| `ConsultationPolicy` | Same shape as `ProductPolicy`, against the `product.consultation.*` permissions |
| `ServicePolicy` | Same shape as `ProductPolicy`, against the `product.service.*` permissions |

## Frontend

`resources/js/Modules/Product/`

- `admin/pages/` — `products/`, `categories/`, `consultations/`, `services/` (each `Index`, `Create`, `Show`, `Edit`). In the admin sidebar, Products and Categories sit under **Product Management**, while Consultations and Services each have their own root menu (**Consultation Management**, **Service Management**). Consultations and services each share one form (`ConsultationForm`, `ServiceForm`) for create and edit and appear under Product Management → Consultations / Services in the admin menu.
- `frontend/pages/products/` — `Index` (filter sidebar, sort) and `Show` (`ProductDetails`: product image, add-to-cart, WhatsApp contact). Listing components: `ProductCard`, `ProductListFilters`, `ProductModal`. No product surface shows a price.

## Imports

`Imports/` contains Maatwebsite Excel import classes (`ProductsImport`, `ProductCategoriesImport`, `ProductImagesImport`, which sets each product's `image` from its primary row in `product_images.xlsx`) paired with seed spreadsheets under `Database/Data/*.xlsx`, used by the seeders to bulk-load catalog data. `ProductsImport` matches each row to a category by its `category_slug` column and skips rows whose category does not exist.
