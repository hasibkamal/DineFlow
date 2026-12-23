# Product Module

**Path:** `app/Modules/Product/`

The restaurant menu: **products** (menu items) grouped into **categories**. Both have English and Japanese names, an optional photo and a dish drawing used when there is no photo. Staff pick from active products on the staff screen; managers edit the menu in the admin panel.

## Models

### `Product`

Table: `products`

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint | PK |
| `category_id` | bigint | nullable, indexed |
| `name` | string | English name |
| `name_ja` | string | nullable; Japanese name for the staff menu |
| `slug` | string | unique; generated from `name` by `ProductObserver` |
| `image` | string | nullable; photo path on the `public` disk, under `uploads/products` |
| `art` | string(60) | nullable; dish drawing spec, e.g. `curry:#C8641F:meat` |
| `price` | unsigned int | default 0; whole yen, tax included |
| `sort_order` | unsigned int | nullable; menu position within the category |
| `status` | string | `ProductStatus`: `active` (shown on the staff menu) or `hidden` |
| `is_archive`, `created_by`, `updated_by`, `deleted_by` | — | via `defaultFields()` |
| timestamps + `deleted_at` | — | soft delete |

Relationships: `category()`, `creator()`, `updater()`.

Scopes: `scopeStatus($status)`, `scopeActive()`, `scopeSearch($search)` (name), `scopeByCategory($id)`, `scopeWithoutArchived()`.

### `ProductCategory`

Table: `product_categories`. A single-level list; products belong directly to a category.

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint | PK |
| `name` | string | |
| `name_ja` | string | nullable |
| `slug` | string | unique; generated from `name` by `ProductCategoryObserver` |
| `art` | string(60) | nullable; dish drawing spec |
| `image` | string | nullable; photo path under `uploads/product_categories` |
| `sort_order` | unsigned int | default 0; order on the staff menu |
| `status` | string | `ProductCategoryStatus`: `active`, `inactive` |
| `is_archive`, audit columns, timestamps, `deleted_at` | — | via `defaultFields()`; soft delete |

Relationship: `products()`. Scopes: `scopeActive()`, `scopeSorted()` (by `sort_order`), `scopeWithoutArchived()`.

## Enums

| Enum | Values |
|------|--------|
| `ProductStatus` | `active`, `hidden` |
| `ProductCategoryStatus` | `active`, `inactive` |
| `ProductPermission` | `product.{view,create,edit,delete,view-all}`, `product.category.{view,create,edit,delete,view-all}` |

## DTOs

| DTO | Fields |
|-----|--------|
| `ProductDTO` | Category, names, price, sort order, status |
| `ProductCategoryDTO` | `name`, `name_ja` |

Photos are passed to the services separately as an `UploadedFile`.

## Services

### `ProductService`

| Method | Description |
|--------|-------------|
| `create($dto, $image)` | Creates the product. Stores the photo with `uploadFile($image, 'products', $name)` when given |
| `update($product, $dto, $image)` | Updates the product. `replaceFile()` swaps the photo when a new one is given, and keeps the old one otherwise |
| `delete()`, `forceDelete()`, `restore()` | |
| `toggleActive($product)` | Switches between `active` and `hidden` |

### `ProductCategoryService`

| Method | Description |
|--------|-------------|
| `create($dto, $image)` | New categories are `active` and go to the end of the menu (`nextSortOrder()`). Stores the photo with `uploadFile($image, 'product_categories', $name)` |
| `update($category, $dto, $image)` | Updates the names; `replaceFile()` swaps the photo when a new one is given |
| `delete($category)` | Soft-deletes the category; `ProductCategoryObserver` deletes its products too |

`ProductCategoryRepository::reorder($ids)` saves the menu order after a drag; categories missing from the list keep their order after the listed ones. `ProductCategoryRepository::move($category, 'up'|'down')` swaps a category with its neighbour, for the arrow keys on the drag handle.

`ProductRepository::reorder($categoryId, $ids)` saves the order of one category's products after a drag (their `sort_order`, the order on the staff menu); products missing from the list keep their order after the listed ones.

## Observers

- `ProductObserver`:
  - Sets the slug on create, and again when the name changes.
  - Clears the `configuration` cache when saved (create, update, restore) or deleted.
  - Deletes the photo when the product is force-deleted.
- `ProductCategoryObserver`:
  - Sets the slug in the same way.
  - Cascades a delete to the category's products.
  - Clears the `category_menu` and `configuration` caches when saved (create, update, restore) or deleted.
  - Deletes the photo when the category is force-deleted.

## Requests

| Request | Rules |
|---------|-------|
| `StoreProductRequest` / `UpdateProductRequest` | `category_id`, `name`, `name_ja`, `price` (whole yen, 0–10,000,000), `sort_order`, `status`, `image` (JPEG/PNG/GIF/WEBP, max 2 MB) |
| `StoreProductCategoryRequest` / `UpdateProductCategoryRequest` | `name`, `name_ja`, `image` (JPEG/PNG/GIF/WEBP, max 2 MB) |
| `MoveProductCategoryRequest` | `direction`: `up` or `down` |
| `ReorderProductCategoriesRequest` | `ids`: distinct ids of categories that exist and aren't archived, in the new order |
| `ReorderProductsRequest` | `category_id` (must exist); `ids`: distinct ids of that category's products, not archived, in the new order |

## Policies

- `ProductPolicy`: `product.view` (or `product.view-all`) to list; `product.create`, `product.edit` and `product.delete` for changes.
- `ProductCategoryPolicy`: the matching `product.category.*` permissions.

## Routes

### Admin (`web, auth, verified, check`)

| Method | Path | Name |
|--------|------|------|
| GET | `/admin/products` | `admin.products.index` (filters: `search`, `status`, `category`) |
| GET/POST | `/admin/products/create`, `/admin/products` | `admin.products.create`, `.store` |
| GET | `/admin/products/{product}` | `admin.products.show` |
| GET/PUT | `/admin/products/{product}/edit`, `/admin/products/{product}` | `admin.products.edit`, `.update` |
| DELETE | `/admin/products/{product}` | `admin.products.destroy` |
| POST | `/admin/products/reorder` | `admin.products.reorder` (`category_id` and its product `ids` in the new order; `ReorderProductsRequest`, policy `reorder`) |
| POST | `/admin/products/{product}/toggle-active` | `admin.products.toggle-active` |
| GET/POST/PUT/DELETE | `/admin/product-categories/...` | `admin.product-categories.*` (resource) |
| POST | `/admin/product-categories/reorder` | `admin.product-categories.reorder` (`ids` in the new order; `ReorderProductCategoriesRequest`, policy `reorder`) |
| POST | `/admin/product-categories/{productCategory}/move` | `admin.product-categories.move` |

Saving a product returns to the product list filtered to its category; saving a category returns to the category list.

Forms that upload a photo send `multipart/form-data`. An edit posts with `_method=put`, because PHP only reads multipart bodies on POST.

### Public (`web`)

`/products` and `/products/{product:slug}` render a read-only menu listing and item page (`Product/Frontend/products/*`).

### API

See [API reference](../06-api/authentication-api.md): `GET /api/product-categories` (public), `GET /api/products` and `GET /api/products/{product}` (Sanctum).

## Frontend (`resources/js/Modules/Product/admin/`)

- **Products page** (`pages/products/Index.tsx`, `components/products/ProductGrid.tsx`):
  - Category list on the left with product counts.
  - Search and an "Active and hidden" filter.
  - Product cards with a photo or dish drawing, name, category, price and a show/hide switch.
  - "Add product" and clicking a card open `ProductForm` in a dialog.
  - With one category picked, no search and "Active and hidden" shown, each card has a drag handle: drag a card to change its place on the staff menu (arrow keys on the handle move it one place). Otherwise a hint says how to get there.
- **`ProductForm`**: photo (with preview and a client-side 2 MB check), name, Japanese name, price, category, and "Show on the staff menu".
- **Categories page** (`components/categories/CategoryList.tsx`): categories in menu order; drag a category by its handle to move it (arrow keys on the handle move it one place), plus edit and delete. "Add category" and edit open `CategoryForm` in a dialog.
- **`CategoryForm`**: photo, name, Japanese name.
- Both pages sort with `useDragSort` (`resources/js/Core/Admin/composables/useDragSort.ts`): the item follows the pointer (mouse or touch), lands on the nearest place, and the others slide aside; the new order shows at once and is saved in one request.
- **`MenuDish`**: shows the photo, or the dish drawing when there is none. **`MenuSwitch`** is the switch control.
- **`format.ts`**: `yen()`, which formats as `¥1,500`.

## Seeding

`MenuSeeder` loads `Database/Data/menu.php`: the restaurant's categories in menu order (with Japanese names and dish drawings) and every item with its price. Existing rows are matched by name and updated, so it is safe to run again. `DatabaseSeeder` calls it.

`ProductCategorySeeder` and `ProductSeeder` import the older spreadsheet data in `Database/Data/*.xlsx` through the classes in `Imports/`. They are not part of `DatabaseSeeder`.
