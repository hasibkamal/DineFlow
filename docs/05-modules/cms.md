# CMS Module

**Path:** `app/Modules/CMS/`

The restaurant itself: its **tables**, its **settings** (the single `Configuration` record), and two of the three staff screen pages: **Tables**, where orders are taken, and **Settings**. The third staff page, the order history, belongs to the [Order module](order.md) but shares this module's staff components.

## Models

### `Table`

Table: `tables`

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint | PK |
| `number` | string(20) | unique among tables; upper-case letters, digits and `-`, e.g. `12` or `1A` |
| `status` | string | `TableStatus`: `active` (in use) or `inactive` |
| `is_archive`, audit columns, timestamps, `deleted_at` | — | via `defaultFields()`; soft delete |

Scopes: `scopeActive()`, `scopeOrderByNumber($direction)` (numbers in natural order), `scopeSearch($search)`, `scopeWithoutArchived()`. Relationships: `creator()`, `updater()`.

The staff screen also has a fixed **Take Out** table (`TAKEOUT` in `frontend/composables/format.ts`, `OrderService::TAKEOUT_TABLE` on the server). It is not stored in this table.

### `Configuration`

The restaurant's settings: one record.

Table: `configurations`

Fields: `restaurant_name`, `logo`, `registration_number` (invoice number, `T` + 13 digits), `receipt_footer`, `receipt_credit`, `tax_dine_in` (default 10), `tax_takeout` (default 8), `paper_width` (58 or 80, default 80), `auto_print_kitchen` (default on), `auto_print_receipt` (default off), `kitchen_prices` (default off), `status` (`ConfigurationStatus`: `active`, `inactive`), plus `defaultFields()`. There are no website, contact or social link fields.

`socialLinks()` returns only the filled-in social URLs. Scopes: `scopeActive()`, `scopeWithoutArchived()`.

`ConfigurationObserver` clears the `configuration` cache on create and update. The global `configuration()` helper (cached 1 hour) shares this record with every Inertia page.

## Enums

| Enum | Values |
|------|--------|
| `TableStatus` | `active`, `inactive` |
| `ConfigurationStatus` | `active`, `inactive` |
| `CmsPermission` | `cms.table.{view,create,edit,delete}`, `cms.configuration.{view,create,edit,delete}` |

## Services

| Service | Description |
|---------|-------------|
| `TableService` | Create, update, delete, force delete, restore, and `toggleActive()` (in use / not in use) |
| `ConfigurationService` | `getOrCreate()` for the single record, and `update()` with logo and favicon uploads |
| `StaffMenuService` | What the staff screen needs: `tables()` (active table numbers in order), `categories()` (active categories in menu order, with `name_ja` and `art`) and `items()` (active products with Japanese name, category, price, photo URL and `art`) |

## Routes

### Staff screen (`Routes/web.php`, `web` + `auth, check`)

| Method | Path | Name | Page |
|--------|------|------|------|
| GET | `/` | `cms.index` | Redirects to `/tables` |
| GET | `/tables` | `cms.tables.index` | `CMS/Frontend/tables/Index`. `?table=12` opens that table |
| GET | `/settings` | `cms.settings.index` | `CMS/Frontend/settings/Index` |

Both controllers authorize with `OrderPolicy::create`, which allows admin and staff users.

### Admin (`Routes/admin.php`, `web, auth, check`)

| Method | Path | Name |
|--------|------|------|
| GET/POST/PUT/DELETE | `/admin/cms/tables/...` | `admin.cms.tables.*` (resource) |
| POST | `/admin/cms/tables/{table}/toggle-active` | `admin.cms.tables.toggle-active` |
| GET | `/admin/cms/configuration` | `admin.cms.configuration.edit` |
| PUT | `/admin/cms/configuration` | `admin.cms.configuration.update` |

### API (`auth:sanctum`)

`GET /api/cms/configurations`, `GET /api/cms/configurations/{configuration}`.

## Frontend

### Staff screen (`resources/js/Modules/CMS/frontend/`)

The staff pages render without a layout and draw their own chrome with `components/StaffShell.tsx`, which has the bottom tab bar: Tables, Orders, Settings.

- **Tables** (`pages/tables/Index.tsx`, `components/tables/`):
  - `TablesView`: the tables board, showing which tables have an open order.
  - `OrderView`: one table's order screen. Pick a category, add items, change quantities, add notes (`NoteDialog`), then send the round. Sending posts to `orders.store`.
- **Ticket flow** (`components/orders/`):
  - `TicketFlow` and `Ticket`: preview and print kitchen tickets and reprints.
  - `CancelDialog`: cancels items and prints a cancel ticket. The cancellation is kept on the device only.
- **Settings** (`pages/settings/Index.tsx`, `components/settings/SettingsView.tsx`):
  - Language, English or Japanese (`LangSwitch`).
  - Kitchen ticket options.
  - Password change, which posts to `/change-password`.
  - Sign out, and a link to the admin panel for users with `dashboard.core.view`.
- **Composables:**
  - `useStaffCore`: shared screen state.
  - `i18n.ts`: English and Japanese strings.
  - `format.ts`: yen, clock and other formatting, plus settings kept in `localStorage` under the `momo.` prefix.
  - `art.ts`: dish drawings.
  - `orders/`, `tables/`, `settings/`: one hook per page.
- **`Dish`** draws an item's photo or dish drawing. **`Icon`** holds the staff screen icons.

The `components/home/` and `components/cart/` folders are left over from the old storefront. Nothing renders `HomePage` or `Cart` any more; only `CartDrawer` is still imported, by the `FrontendLayout` header (`Core/Frontend/components/Header/HeaderTop.tsx`).

### Admin (`resources/js/Modules/CMS/admin/`)

- **Tables** (`pages/tables/`, `components/tables/`): a grid of table cards (`TableCard`) with edit and delete. `TableForm` opens in a dialog with the table number and an "In use" switch.
- **Settings** (`pages/configurations/Edit.tsx`, `components/configurations/ConfigurationForm.tsx`): cards for "On the receipt" (restaurant name, registration number, two closing lines), "Tax included in prices" (dine-in and take-out %), "Printing" (paper width, auto-print kitchen tickets, auto-print receipt after payment, prices on kitchen tickets) and "Logo". A live receipt preview sits beside them. A save without `status` keeps the record active.
