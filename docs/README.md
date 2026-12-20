# Website Documentation

Industrial product catalog with an admin panel and a public storefront, built on Laravel 13 with a modular monolith architecture. Products, consultations and services carry no price.

## Stack

- PHP 8.4 / Laravel 13
- Inertia.js v3 + React 19 (TypeScript)
- Laravel Fortify + Sanctum
- Spatie Permission v7
- Laravel Wayfinder
- Tailwind CSS v4
- Maatwebsite Excel (catalog seeding), mPDF, Chart.js
- Pest v4

## Sections

| Folder | Contents |
|--------|----------|
| [01-architecture](01-architecture/system-architecture.md) | System architecture overview |
| [02-database](02-database/migration_macro.md) | Migration macro (`defaultFields()`) |
| [03-standards](03-standards/) | Coding standards and folder structure |
| [04-core](04-core/) | Authentication, account-status check, roles/permissions and data scoping |
| [05-modules](05-modules/) | Business module documentation |
| [06-api](06-api/authentication-api.md) | API reference |
| [07-docker](07-docker/DOCKER_README.md) | Dockerized local/production environment |

## Modules

| Module | Description |
|--------|-------------|
| [Authentication](05-modules/authentication.md) | Fortify wiring, customer-only self-registration, core roles, permissions, role assignment, profile/security pages |
| [CMS](05-modules/cms.md) | Sliders, testimonials, site configuration, homepage, about/contact pages, error logs, cart UI |
| [Dashboard](05-modules/dashboard.md) | Product-based admin dashboard for core users |
| Notification | Email notifications (verification, welcome, password reset) and an admin test page at `/admin/notifications`, hidden from the sidebar; no separate doc |
| [Product](05-modules/product.md) | Products (one image each), categories, consultations, services and the storefront catalog. The admin sidebar shows them as Product, Consultation and Service Management |
| [User](05-modules/user.md) | User profiles, user management, account status pages |

### Removed modules and features

These modules were removed, along with their code, frontend pages, tests and docs: Company, Credit, Customer, Inquiry, Inventory, Order, Payment, Procurement, Report, RFQ, Shipment and Vendor. The admin sidebar no longer links to them.

Features removed from the remaining modules:

- **Product:** draft products, brands, departments, sub-categories, variants, currency, prices, the `attributes` (key features) column, and the `product_images` table, which is replaced by a single `image` column.
- **Consultations and services:** prices.
- **CMS:** search keywords, and the compare and quotation pages.
- **Dashboard:** the vendor, company, customer and storefront dashboards.
- **Notification:** the comparison, inquiry response, order confirmation, quotation, RFQ quotation and user-suspended emails.
- **Registration:** company and vendor sign-up. Self-registration now creates customer accounts only.

## Upgrading an existing database

The removed tables and columns were taken out of the create migrations themselves, so an existing database must be rebuilt with `php artisan migrate:fresh --seed`. The one remaining cleanup migration, `app/Modules/Auth/Database/migrations/2026_12_18_130000_remove_non_core_dashboard_permissions.php`, deletes the removed dashboard permissions and is safe on fresh databases.
