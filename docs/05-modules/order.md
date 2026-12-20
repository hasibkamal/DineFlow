# Order Module

**Path:** `app/Modules/Order/`

Orders taken on the staff screen and managed in the admin panel. A table has at most one open order at a time. Each time staff send items to the kitchen, a new **round** is added to that order, holding its **items**.

## Models

### `Order`

Table: `orders`

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint | PK |
| `tracking_number` | string | unique, nullable. Filled by `OrderObserver::creating` with `generateTrackingNumber('ORD')`: `ORD-{ddmmyy}-{000001}`, counting up within the day |
| `user_id` | bigint | nullable; the staff member who opened the order |
| `order_type` | string | `restaurant` (default) or `takeout` |
| `table_number` | string | nullable; `Take Out` for take-out orders |
| `total_amount` | decimal(12,2) | sum of the item subtotals, updated on every round |
| `paid_amount` | decimal(12,2) | nullable |
| `payment_method` | string | nullable; `PaymentMethod` |
| `card_amount`, `cash_amount`, `paypay_amount` | decimal(12,2) | nullable; the split per payment method |
| `payment_status` | enum | `unpaid` (default), `paid` |
| `order_status` | enum | `pending` (default), `prepare`, `completed`, `cancel-request`, `canceled` |
| `order_date` | datetime | nullable; set to now on create when blank |
| `print_request` | boolean | set when a round is sent or a print is requested from the admin |
| `status`, `is_archive`, `created_by`, `updated_by`, `deleted_by` | — | via `defaultFields()` |
| timestamps + `deleted_at` | — | soft delete |

Relationships: `user()`, `rounds()`, `items()`, `creator()`, `updater()`.

Scopes: `scopeSearch($search)` (tracking number or table number), `scopeWithoutArchived()`.

### `OrderRound`

Table: `order_rounds`. One send from the staff screen.

Fields: `user_id` (staff who sent it), `order_id`, `table_number`, `is_printed`, plus `defaultFields()`.

Relationships: `order()`, `user()`, `items()`.

### `OrderItem`

Table: `order_items`

Fields: `user_id`, `order_id`, `round_id`, `product_id`, `price` (copied from the product when sent), `quantity`, plus `defaultFields()`.

Relationships: `order()`, `round()`, `product()`, `user()`. `subtotal()` returns price × quantity.

## Enums

| Enum | Values |
|------|--------|
| `OrderStatus` | `pending`, `prepare`, `completed`, `cancel-request`, `canceled`. `OrderStatus::open()` returns pending, prepare and cancel-request |
| `PaymentStatus` | `unpaid`, `paid` |
| `PaymentMethod` | `cash`, `card`, `paypay`, `mixed` |
| `OrderPermission` | `order.view`, `order.edit`, `order.delete` |

## Services

### `OrderService`

| Method | Description |
|--------|-------------|
| `placeRound($tableNumber, $lines, $staff)` | In a transaction: finds the table's open order or creates one (take-out when the table is `Take Out`), adds a round, adds an item per line at the product's current price, then updates `total_amount` and sets `print_request` |
| `update($order, $dto)` | Updates status, payment and table |
| `delete($order)` | Soft-deletes the order with its items and rounds |
| `forceDelete()`, `restore()` | |
| `requestPrint($order)` | Sets `print_request` |

### `StaffRoundService`

Builds the round lists the staff screen shows.

| Method | Description |
|--------|-------------|
| `openRounds()` | Every round of an open order: the tables board and a table's "Ordered" tab |
| `recentRounds()` | Rounds of open orders plus all of today's, newest first: the order history |

Each round carries its order's tracking number (`order_no`), status, staff name and lines.

## Repository

`OrderRepository`:
- `paginate()`: search, order-status and payment-status filters, and a sort whitelist.
- `stats()`: order counts per status.
- `findOpenForTable()`, `loadDetails()` (user, rounds with staff, items with product), `openTotalsByTable()`.
- `update()`, `delete()`, `forceDelete()` and `restore()`.

## Policy

`OrderPolicy`:
- `viewAny` and `view` need `order.view`. `update` and `requestPrint` need `order.edit`. `delete` needs `order.delete`.
- `create` allows any core user. The staff screen controllers use it as their gate.

## Routes

### Staff screen (`Routes/web.php`, `web, auth, check`)

| Method | Path | Name | Description |
|--------|------|------|-------------|
| GET | `/orders` | `orders.index` | Staff order history |
| POST | `/orders` | `orders.store` | Send a round: `table_number`, `lines[].product_id`, `lines[].quantity` (`PlaceRoundRequest`) |

### Admin (`Routes/admin.php`, `web, auth, verified, check`)

| Method | Path | Name |
|--------|------|------|
| GET | `/admin/orders` | `admin.orders.index` (filters: `search`, `order_status`, `payment_status`, `sort_by`, `sort_direction`, `per_page`) |
| GET | `/admin/orders/{order}` | `admin.orders.show` |
| GET | `/admin/orders/{order}/edit` | `admin.orders.edit` |
| PUT/PATCH | `/admin/orders/{order}` | `admin.orders.update` (`UpdateOrderRequest`: `order_status`, `payment_status`, `table_number`, `payment_method`, amounts) |
| DELETE | `/admin/orders/{order}` | `admin.orders.destroy` |
| POST | `/admin/orders/{order}/print-request` | `admin.orders.print-request` |

## Frontend

### Admin (`resources/js/Modules/Order/admin/`)

- `pages/orders/Index.tsx`: one list page for every order list. The sidebar links filter it with `?order_status=pending`, `cancel-request`, `completed` or `canceled`; "All orders" has no filter.
- `pages/orders/Show.tsx`: the order page, laid out like the design's order details panel:
  - **Header:** table name, tracking number and status pill.
  - **Details:** when it was ordered, staff, payment method and the cash, card and PayPay amounts.
  - **Rounds:** each round ("Order 1", "Order 2", …) with its time, print state and lines (quantity, item, unit price, line amount).
  - **Footer:** the total and the actions for the status:
    - Pending: Take payment, Kitchen print, Edit order, Cancel order.
    - Cancel requested: Cancel the order, or Decline (back to pending).
    - Completed: Print receipt, Change payment, Delete order.
    - Cancelled: Delete order.
  - Cancelling, declining and deleting ask for confirmation first.
- `pages/orders/Edit.tsx`: the edit form as a page.
- `components/orders/OrderForm.tsx`: the status, payment and table form, shown in a dialog.
- `components/orders/columns.tsx`, `OrderTable.tsx`: the list table, plus `requestPrint()`.

### Staff screen (`resources/js/Modules/Order/frontend/`)

`pages/orders/Index.tsx` is the order history. It shares the staff shell, ticket flow and cancel dialog with the CMS module's tables screen (see [CMS](cms.md)).

Cancelling items on the staff screen prints a cancel ticket for the kitchen. The cancellation is kept on that device only; it does not create a cancel request on the server yet.

## Admin sidebar badges

`HandleInertiaRequests` shares `adminCounts` (`pending`, `cancelRequests`) on admin pages for users with `order.view`. The sidebar shows them next to Pending orders and Cancel requests.
