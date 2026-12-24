# Print Module

**Path:** `app/Modules/Print/` (frontend: `resources/js/Modules/Print/admin/`, styles: `resources/css/admin/print.css`)

Everything the restaurant prints: kitchen tickets, cancel tickets, guest bills and receipts. Every ticket is stored as a print job and sent to the printer by a queued Laravel job. The Print requests page lists the tickets that have not printed.

The module depends on Order (a print job belongs to an order); Order does not depend on it. Order fires events and the Print module listens.

## Model

### `PrintJob`

Table: `print_jobs`. One ticket sent to the printer.

Fields: `order_id`, `round_id` (a kitchen ticket for one round; null for the whole order), `user_id` (who asked), `kind` (`PrintKind`), `copies`, `print_status` (`PrintStatus`), `attempts`, `error` (the printer's last error), `printed_at`, plus `defaultFields()`. Indexed on `order_id`, `round_id` and (`print_status`, `kind`).

Relationships: `order()`, `round()`, `user()`.

Scopes:
- `open()`: waiting, queued or failed.
- `live()`: the order still exists, and so does the round of a one-round ticket. Deleting an order, or removing a round's last item, takes its tickets off Print requests.

## Enums

| Enum | Values |
|------|--------|
| `PrintKind` | `kitchen`, `bill`, `receipt`, `cancel` |
| `PrintStatus` | `waiting` (not sent yet), `queued` (on the queue), `printed`, `failed` (after 3 tries), `dismissed` (the order was paid or cancelled first). `PrintStatus::open()` returns waiting, queued and failed |

## How a ticket prints

1. A print job is created as `waiting` by `PrintJobService::request()`.
2. `send()` marks it `queued` and dispatches `Jobs/SendPrintJob` after the surrounding transaction commits.
3. `SendPrintJob` skips a job that is no longer `queued`. It dismisses a job that is no longer `live()`. Otherwise it counts the attempt, hands the job to the `TicketPrinter`, then marks it printed. It tries 3 times (after 5 and 15 seconds). `failed()` marks the job `failed`, so it stays under Print requests. A job marked done or dismissed during the retries keeps that status.
4. A printed kitchen ticket marks its round, or every round of the order, as printed (`order_rounds.is_printed`).

The queue worker must be running. `composer run dev` starts one; production needs `php artisan queue:work`.

## Printers

- `Printing/TicketPrinter`: the printer contract. Throw when the printer does not take the ticket.
- `Printing/LogTicketPrinter`: the default. It writes each ticket to the log. To print on paper, bind another `TicketPrinter` in `PrintServiceProvider::register()`.
- `Printing/TicketText`: the ticket as plain text, 32 characters wide on 58 mm paper and 48 on 80 mm. It has a title (Kitchen, Extra order, Cancel, Guest bill, Receipt), then table, order ID, staff and time, then the lines. Bills and receipts add prices and the total.

## Order events

`PrintServiceProvider::LISTEN` maps the Order module's events to listeners:

| Event (Order) | Listener (Print) | What happens |
|---------------|------------------|--------------|
| `RoundPlaced` | `QueueKitchenTicket` | The round gets a kitchen ticket. It is queued at once when `auto_print_kitchen` is on (or there are no settings); otherwise it waits under Print requests |
| `OrderPaid` | `DismissOrderTickets` | The order's open kitchen tickets and bills are dismissed |
| `OrderCanceled` | `DismissOrderTickets` | The same; cancel tickets and receipts still print |

The events fire inside the order's transaction, so the print jobs commit or roll back with the order.

## Service and repository

`PrintJobService`:

| Method | Description |
|--------|-------------|
| `request($order, $kind, $roundId, $copies, $user, $send)` | Stores a job and queues it, unless `$send` is false; it then waits under Print requests |
| `send($printJob)` | Marks it queued and dispatches `SendPrintJob` after commit |
| `reprint($printJob, $user)` | Leaves a job that is already queued alone, so it doesn't print twice. Queues a waiting or failed job again. Copies a printed job into a new one |
| `markPrinted($printJob)` | Marks it printed now; a kitchen ticket also marks its rounds printed |
| `markFailed($printJob, $error)` | Marks a still-queued job failed, with the printer's error |
| `dismiss($printJob)` | Closes it without printing |
| `dismissFor($order)` | Dismisses the order's open kitchen tickets and bills |

`PrintJobRepository` has these methods:
- `open()`: open jobs, oldest first.
- `recentlyPrinted()`: today's printed kitchen tickets, newest first.
- `openCount()`: used for the sidebar badge and the dashboard.
- `create()`, `update()` and `dismissOpen()`.

## Policy

`PrintJobPolicy` follows the order permissions:
- `viewAny` needs `order.view`.
- `create` (send a ticket) and `update` (print again, Done) need `order.edit`.

## Routes (`Routes/admin.php`, `web, auth, verified, check`)

| Method | Path | Name |
|--------|------|------|
| GET | `/admin/print-requests` | `admin.print-requests.index` |
| POST | `/admin/print-requests/orders/{order}` | `admin.print-requests.store`. Uses `StorePrintJobRequest`: `kind` (kitchen, bill, receipt or cancel; default bill), `round_id` (a round of that order), `copies` (1–9) |
| POST | `/admin/print-requests/{printJob}/print` | `admin.print-requests.print`: queue it again, or print a done ticket again as a new job |
| POST | `/admin/print-requests/{printJob}/done` | `admin.print-requests.done`: mark it printed without printing |

## Frontend (`resources/js/Modules/Print/admin/`)

- `pages/print-requests/Index.tsx` is Print requests, under Pending orders in the sidebar.
  - One card per open ticket, oldest first. Each card shows:
    - the table and minutes waiting (yellow from 10, red from 20)
    - "New order" or "Extra order, round N", with the staff and order ID
    - "Sending to the printer" or "The printer did not respond", when that applies
    - the lines, with Print, Done and View order (the order details panel)
  - Beside the cards, "Total to cook" adds up the dishes on the kitchen tickets.
  - Below, "Just marked as done" lists today's printed kitchen tickets, each with Print again.
  - The page refreshes every 10 seconds (`usePoll`).
- `components/PrintDialog.tsx` is the order desk's print dialog: the ticket, copies, then sending (the paper feeds out) and "Sent to the printer". If it fails: print again, print from this device, or continue. Completed orders switch between receipt and guest bill. `cancelTicket()` offers the kitchen a cancel ticket once the kitchen has the order.
- `components/Ticket.tsx` is the receipt-printer ticket (kitchen, extra, cancel, guest bill, receipt). `useReceiptSettings()` reads the restaurant name, registration number, closing lines, tax rates, paper width and print options from the settings. The order desk, the Settings preview and the report slips use it.
- `composables/tickets.ts` holds the ticket settings (`ReceiptSettings`, `receiptSettings()`) and the ticket builders `kitchenSlip()` and `billSlip()`. The bill shows the tax included, at the dine-in or take-out rate.
- `types/print-job.ts` holds the `PrintJob`, `PrintKind` and `PrintStatus` types.

The receipt prints on its own after payment when `auto_print_receipt` is on.
