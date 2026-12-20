# DineFlow

DineFlow is a restaurant point-of-sale system. Staff take orders table by table on a phone or tablet and send them to the kitchen. Managers run the restaurant from an admin panel: orders and payments, the menu, tables, users and the day's sales.

It is built as a Laravel modular monolith with an Inertia + React frontend.

## Features

**Staff ordering screen** (`/tables`, `/orders`, `/settings`)

- Tables grid showing which tables are busy, plus a "Take Out" table.
- Order screen: pick items by category, adjust quantities and send the round to the kitchen. Each send adds a new round to the table's open order.
- Kitchen tickets, reprints and item cancel tickets, printed from the device.
- Order history for the day.
- English and Japanese menu names and interface.
- Staff settings: language, ticket options, password change, sign out.

**Admin panel** (`/admin/...`)

- Dashboard: today's sales, payment split, what is happening now, busy tables, sales by hour, best sellers and the last 10 days.
- Orders: pending orders, cancel requests, completed, cancelled and all orders. Each order has a details page for taking payment, printing, editing, cancelling and deleting.
- Menu: products (photo, English and Japanese names, price in yen, shown or hidden) and categories (photo, names, menu order).
- Restaurant: tables, users and restaurant settings.
- System: roles, permissions and user-role assignment.
- Account: profile and password. Fortify's two-factor authentication is enabled, but its settings are hidden on the security page for now.

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | PHP 8.4, Laravel 13 |
| Frontend | React 19, Inertia.js v3, TypeScript, Tailwind CSS v4 |
| Auth | Laravel Fortify (web), Laravel Sanctum (API) |
| Roles and permissions | Spatie Laravel Permission |
| Route helpers | Laravel Wayfinder |
| Database | MySQL |
| Tests | Pest v4 |
| Code style | Laravel Pint, ESLint, Prettier |

## Getting started

Requirements: PHP 8.4, Composer, Node.js 20+, MySQL 8.

```bash
git clone <repository-url> dineflow
cd dineflow

composer install
npm install

cp .env.example .env
php artisan key:generate
```

Set `APP_NAME=DineFlow`, `APP_URL` and the `DB_*` values in `.env`, then:

```bash
php artisan migrate --seed
php artisan storage:link
composer run dev
```

`composer run dev` starts the Laravel server, the queue worker and Vite together. Open `APP_URL` and sign in.

`php artisan storage:link` is needed for uploaded product and category photos to show. Run it on every machine that serves the app.

### Seeded data

`php artisan db:seed` runs:

- `RolesAndPermissionsSeeder`: the Super Admin, Developer and Admin roles and every module permission.
- `UserSeeder`: the accounts in `config/defaults/users.php` (a Super Admin and a Developer). Change their passwords before going live.
- `MenuSeeder`: the restaurant's categories and menu items with prices. It is safe to run again.

### Docker

A Docker setup with MySQL, Redis and phpMyAdmin is described in [docs/07-docker/DOCKER_README.md](docs/07-docker/DOCKER_README.md).

## Common commands

```bash
composer run dev                                   # app server, queue worker and Vite
npm run build                                      # production frontend build
php artisan test --compact                         # all tests
php artisan test --compact --filter=OrderController
vendor/bin/pint --dirty                            # format changed PHP files
npm run lint                                       # ESLint
npm run format                                     # Prettier
php artisan wayfinder:generate --with-form         # regenerate TypeScript route helpers
```

## Project layout

```plaintext
app/Modules/            Backend modules: Auth, CMS, Dashboard, Notification, Order, Product, User
resources/js/Core/      Shared frontend: layouts, admin shell, form kit, UI primitives
resources/js/Modules/   Frontend per module, split into admin/ and frontend/
tests/Feature/          Pest feature tests
docs/                   Project documentation
```

## Documentation

Start at [docs/README.md](docs/README.md). It covers the architecture, coding standards, roles and permissions, each module and the API.
