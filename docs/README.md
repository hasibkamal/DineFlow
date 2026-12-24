# DineFlow Documentation

DineFlow is a restaurant point-of-sale system. It has two parts:

- **The staff ordering screen** (`/tables`, `/orders`, `/settings`): a full-screen app for phones and tablets. Staff pick a table, add menu items and send each round to the kitchen.
- **The admin panel** (`/admin/...`): orders and payments, the menu, tables, users, sales and access control.

The app is a Laravel 13 modular monolith with an Inertia v3 + React 19 frontend. Prices are in yen, tax included, stored as whole numbers.

For setup and everyday commands, see the [project README](../README.md).

## Stack

- PHP 8.4 / Laravel 13
- Inertia.js v3 + React 19 (TypeScript)
- Laravel Fortify + Sanctum
- Spatie Permission
- Laravel Wayfinder
- Tailwind CSS v4
- Maatwebsite Excel (seed imports), mPDF
- Pest v4

## Sections

| Folder | Contents |
|--------|----------|
| [01-architecture](01-architecture/system-architecture.md) | System architecture, request flow, frontend layout |
| [02-database](02-database/migration_macro.md) | Migration macro (`defaultFields()`) |
| [03-standards](03-standards/) | Coding standards and folder structure |
| [04-core](04-core/) | Authentication, account-status check, roles, permissions and data scoping |
| [05-modules](05-modules/) | One page per business module |
| [06-api](06-api/authentication-api.md) | API reference |
| [07-docker](07-docker/DOCKER_README.md) | Dockerized local and production environment |

## Modules

| Module | Description |
|--------|-------------|
| [Authentication](05-modules/authentication.md) | Fortify wiring, core roles, permissions, role assignment, admin profile and security pages |
| [CMS](05-modules/cms.md) | Restaurant tables, restaurant settings (`Configuration`), and the staff tables and settings screens |
| [Dashboard](05-modules/dashboard.md) | The admin sales dashboard |
| Notification | Email notifications (verification, welcome, password reset) and an admin test page at `/admin/notifications`, hidden from the sidebar; no separate doc |
| [Order](05-modules/order.md) | Orders, rounds and items; the staff order history and round sending; the admin order lists and order page |
| [Print](05-modules/print.md) | Print jobs for kitchen tickets, bills and receipts, the queued printer job and printer drivers, the Print requests page, the ticket preview and print dialog |
| [Product](05-modules/product.md) | Menu products and categories, with photos, Japanese names and dish drawings |
| [Report](05-modules/report.md) | Item wise sales, item summary, daily sales and the daily close, with CSV download and printing |
| [User](05-modules/user.md) | User accounts and profiles, admin user management, account status pages |

## Admin sidebar

| Group | Items |
|-------|-------|
| — | Dashboard |
| Orders | Pending orders, Print requests, Cancel requests, Completed orders, Cancelled orders, Transactions |
| Menu | Products, Categories |
| Reports | Item wise sales, Item summary, Daily sales, Daily close |
| Restaurant | Tables, Users, Settings |
| System | Roles, Permissions, User roles |
| Account | Profile, Security |

Each item shows only when the user has its permission. The Pending orders, Print requests and Cancel requests items show live counts.

## Rebuilding the database

The project changes its create migrations directly instead of adding alter migrations, so an existing database should be rebuilt after pulling schema changes:

```bash
php artisan migrate:fresh --seed
```

This deletes all data.

A few migrations change existing tables instead of creating them. They are safe on a fresh database:

| Migration | What it does |
|-----------|--------------|
| `Auth/…/2025_08_14_170933_add_two_factor_columns_to_users_table.php` | Adds Fortify's two-factor columns to `users` |
| `CMS/…/2026_12_18_224646_change_number_to_string_on_tables_table.php` | Makes the table number a string, so tables like `1A` work |
| `CMS/…/2026_12_19_001447_drop_sliders_testimonials_and_error_logs_tables.php` | Drops the removed sliders, testimonials and error log tables |
| `Product/…/2026_12_19_091326_remove_product_publish_permission.php` | Deletes the old `product.publish` permission |
