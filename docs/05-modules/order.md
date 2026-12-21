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
| `order_type` | string | `restaurant` (default), `takeout`, or `uber` for a day's Uber sales (`OrderType`) |
| `table_number` | string | nullable; `Take Out` for take-out orders, empty for Uber sales |
| `total_amount` | decimal(12,2) | sum of the item subtotals, updated on every round |
| `paid_amount` | decimal(12,2) | nullable |
| `payment_method` | string | nullable; `PaymentMethod` |
| `card_amount`, `cash_amount`, `paypay_amount` | decimal(12,2) | nullable; the split per payment method |
| `payment_status` | enum | `unpaid` (default), `paid` |
| `order_status` | enum | `pending` (default), `prepare`, `completed`, `cancel-request`, `canceled` |
| `cancel_reason` | string | nullable; a `CancelReason` value, set when the admin cancels the order |
| `order_date` | datetime | nullable; set to now on create when blank |
| `paid_at` | datetime | nullable; when the payment was first taken. Changing the payment keeps it; marking unpaid clears it |
| `print_request` | boolean | set when a round is sent or a print is requested from the admin |
| `status`, `is_archive`, `created_by`, `updated_by`, `deleted_by` | — | via `defaultFields()` |
| timestamps + `deleted_at` | — | soft delete |

Relationships: `user()`, `rounds()`, `items()`, `creator()`, `updater()`.

Scopes: `scopeSearch($search)` (tracking number, table number or staff name), `scopeWithoutArchived()`.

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
| `OrderType` | `restaurant`, `takeout`, `uber` |
| `ListPeriod` | The list period picker: `today`, `yesterday`, `7`, `15`, `month`, `90`, `180`, `year`, `custom`. `ListPeriod::rangeOf()` turns one into Y-m-d dates |
| `CancelReason` | `Entry mistake`, `Customer changed mind`, `Sold out`, `Took too long` |
| `OrderPermission` | `order.view`, `order.edit`, `order.delete` |

## Services

### `OrderService`

| Method | Description |
|--------|-------------|
| `placeRound($tableNumber, $lines, $staff)` | In a transaction: finds the table's open order or creates one (take-out when the table is `Take Out`), adds a round, adds an item per line at the product's current price, then updates `total_amount` and sets `print_request` when the `auto_print_kitchen` setting is on (an existing request stays set) |
| `update($order, $dto)` | Updates status, payment and table |
| `delete($order)` | Soft-deletes the order with its items and rounds |
| `forceDelete()`, `restore()` | |
| `requestPrint($order, $kind, $roundId)` | Sets `print_request`. A `kitchen` print also marks the round (or every round) printed |
| `takePayment($order, $amounts)` | Stores the cash, card and PayPay amounts, `paid_amount`, `payment_method` (`mixed` for more than one), paid and completed, stamps `paid_at` once and marks every round printed |
| `markUnpaid($order)` | Clears the payment and puts the order back to pending |
| `cancel($order, $reason)` | Cancelled, with the reason |
| `declineCancelRequest($order)` | A cancel request goes back to pending |
| `addUberSales($date, $amounts, $staff)` | Adds a day's Uber sales: a completed, paid `uber` order with no table or items, stamped 21:00 that day, with the card, PayPay and cash amounts |
| `updateQuantities($order, $quantities)` | Item id to quantity; 0 deletes the item, empty rounds are deleted, and the total is recalculated |

### `StaffRoundService`

Builds the round lists the staff screen shows.

| Method | Description |
|--------|-------------|
| `openRounds()` | Every round of an open order: the tables board and a table's "Ordered" tab |
| `recentRounds()` | Rounds of open orders plus all of today's, newest first: the order history |

Each round carries its order's tracking number (`order_no`), status, staff name and lines.

## Repository

`OrderRepository`:
- `paginate()`: search, order-status, payment-status, date-range and staff filters, and a sort whitelist. `pending` lists every open order (pending, preparing and cancel requested). The date range applies to `paid_at` (the order date when there is none) for completed orders and to `order_date` for the rest. Rows carry `items_quantity`.
- `staffWithOrders()`: the staff members who have orders, for the staff filter.
- `transactions()`: completed orders paid in the period, restaurant (dine-in and take-out), Uber or both, searchable by order ID. `transactionTotals()`: the total and the amount per payment method over the same filter, search aside.
- `stats()`: order counts per status.
- `findOpenForTable()`, `loadDetails()` (user, rounds with staff, items with product), `openTotalsByTable()`.
- `update()`, `delete()`, `forceDelete()` and `restore()`.

## Policy

`OrderPolicy`:
- `viewAny` and `view` need `order.view`. `update` and `requestPrint` need `order.edit`. `delete` needs `order.delete`.
- `create` allows admin and staff users. The staff screen controllers use it as their gate.

## Routes

### Staff screen (`Routes/web.php`, `web, auth, check`)

| Method | Path | Name | Description |
|--------|------|------|-------------|
| GET | `/orders` | `orders.index` | Staff order history |
| POST | `/orders` | `orders.store` | Send a round: `table_number`, `lines[].product_id`, `lines[].quantity` (`PlaceRoundRequest`) |

### Admin (`Routes/admin.php`, `web, auth, verified, check`)

| Method | Path | Name |
|--------|------|------|
| GET | `/admin/orders` | `admin.orders.index` (filters: `search`, `order_status`, `payment_status`, `period` (`today`, `yesterday`, `7`, `15`, `month`, `90`, `180`, `year`, `custom` with `from` and `to`; completed orders default to `7`), `staff`, `sort_by`, `sort_direction`, `per_page` (default 20)) |
| GET | `/admin/orders/{order}` | `admin.orders.show` |
| GET | `/admin/orders/{order}/edit` | `admin.orders.edit` |
| PUT/PATCH | `/admin/orders/{order}` | `admin.orders.update` (`UpdateOrderRequest`: `order_status`, `payment_status`, `table_number`, `payment_method`, amounts) |
| DELETE | `/admin/orders/{order}` | `admin.orders.destroy` (back to the list it was deleted from) |
| POST | `/admin/orders/{order}/print-request` | `admin.orders.print-request` (`PrintOrderRequest`: `kind` kitchen, bill, receipt or cancel; `round_id`; `copies` 1–9) |
| POST | `/admin/orders/{order}/payment` | `admin.orders.payment` (`TakeOrderPaymentRequest`: `cash`, `card`, `paypay`; they must add up to the total) |
| DELETE | `/admin/orders/{order}/payment` | `admin.orders.payment.destroy` (mark unpaid) |
| POST | `/admin/orders/{order}/cancel` | `admin.orders.cancel` (`CancelOrderRequest`: `reason`) |
| POST | `/admin/orders/{order}/decline-cancel` | `admin.orders.decline-cancel` |
| PUT | `/admin/orders/{order}/items` | `admin.orders.items.update` (`UpdateOrderItemsRequest`: `items[].id`, `items[].quantity` 0–999) |

All of these need `order.edit`, except the delete, which needs `order.delete`.

| Method | Path | Name |
|--------|------|------|
| GET | `/admin/transactions` | `admin.transactions.index` (`TransactionController`; filters: `period` (default `7`), `from`, `to`, `channel` (`restaurant` or `uber`), `search`, `sort_by`, `sort_direction`, `per_page`) |
| POST | `/admin/transactions/uber` | `admin.transactions.uber.store` (`StoreUberSalesRequest`: `date` up to today, `card`, `paypay`, `cash`, at least one above 0) |

The list needs `order.view`; adding Uber sales needs `order.edit` (`OrderPolicy::addUberSales`).

## Frontend

### Admin (`resources/js/Modules/Order/admin/`)

The order desk follows the design's order screens. Its styles are in `resources/css/admin/order-desk.css`, scoped under `.od`.

- `pages/orders/Index.tsx`: one list page for every order list. The sidebar links filter it with `?order_status=pending`, `cancel-request`, `completed` or `canceled`. Without a filter (`/admin/orders`, no longer in the sidebar) it lists every order.
  - **Pending:** table chip (with "Waiting for print" or "Cancel requested"), order ID, time and minutes ago, staff, items, amount; Kitchen, Bill and Take payment.
  - **Cancel requests:** a card per order with its lines; Cancel the items, Decline, or view.
  - **Completed:** period and staff filters; paid time and payment methods; Receipt and delete.
  - **Cancelled:** order date and reason; View and delete.
  - **Unfiltered:** a status column, with each row's actions for its status.
  - Search, sortable headers and a "N orders, Rows" pager. On phones the rows become cards. Clicking a row opens the details panel.
- `pages/orders/Show.tsx`: the same details panel as a page.
- `pages/transactions/Index.tsx`: Transactions, under Cancelled orders in the sidebar. Period and category (restaurant, Uber or both) filters, an Add Uber sales button, the total with cash, card and PayPay, and a grid of order ID, date, category, the three amounts and the total. Rows open the details panel; an Uber entry shows its amounts and a note that it has no items.
- `components/orders/UberSalesDialog.tsx`: Add Uber sales: the date, then card, PayPay and cash with a running total.
- `components/orders/DeskGrid.tsx`: the grid, search box, period filter and pager both list pages share.
- `components/orders/OrderDesk.tsx`: `useOrderDesk()` (the desk's state and actions) and `OrderDesk` (the details panel and every dialog). The panel shows the rounds with a Kitchen print each, and the actions for the status:
  - Pending: Take payment, Guest bill, Kitchen, Edit order (quantity steppers) and Cancel order.
  - Completed: Print receipt, Kitchen, Change payment (or mark unpaid) and Delete order.
  - Cancelled: Delete order.
- `components/orders/DeskDialogs.tsx`:
  - **Print:** the ticket, copies, then sending (the paper feeds out), printed or failed (print again, print from this device, or continue). Completed orders switch between receipt and guest bill.
  - **Payment:** cash with change and quick amounts, card, PayPay or split. Once paid, the receipt is offered with the change.
  - **Cancel:** with a reason. A cancel ticket is offered when the kitchen already printed the order.
  - **Delete:** asks for confirmation.
- `components/orders/Ticket.tsx`: the receipt-printer ticket (kitchen, extra, cancel, guest bill, receipt). It reads the restaurant name, registration number, closing lines, paper width and kitchen prices from the settings (`useReceiptSettings`). The receipt prints on its own after payment when `auto_print_receipt` is on.
- `composables/orders/desk.ts`: formatting, totals, rounds and ticket building. The bill shows the tax included, using the dine-in and take-out rates from the settings.
- `pages/orders/Edit.tsx` with `components/orders/OrderForm.tsx`: the status, payment and table form.

### Staff screen (`resources/js/Modules/Order/frontend/`)

`pages/orders/Index.tsx` is the order history. It shares the staff shell, ticket flow and cancel dialog with the CMS module's tables screen (see [CMS](cms.md)).

Cancelling items on the staff screen prints a cancel ticket for the kitchen. The cancellation is kept on that device only; it does not create a cancel request on the server yet.

## Admin sidebar badges

`HandleInertiaRequests` shares `adminCounts` (`pending`: every open order, as on the Pending list; `cancelRequests`) on admin pages for users with `order.view`. The sidebar shows them next to Pending orders and Cancel requests.
