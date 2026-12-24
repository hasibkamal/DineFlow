<?php

use App\Models\User;
use App\Modules\Order\Enums\OrderPermission;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Enums\PrintStatus;
use App\Modules\Print\Jobs\SendPrintJob;
use App\Modules\Print\Models\PrintJob;
use App\Modules\Print\Printing\TicketPrinter;
use App\Modules\Print\Printing\TicketText;
use App\Modules\Print\Repositories\PrintJobRepository;
use App\Modules\Print\Services\PrintJobService;
use App\Modules\Product\Models\Product;
use App\Modules\User\Enums\UserStatus;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(OrderPermission::values())->each(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
});

/**
 * @param  list<string>  $permissions
 */
function printDeskUser(array $permissions): User
{
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $role = Role::firstOrCreate(['name' => 'Print Desk Test Role '.implode(',', $permissions)]);
    $role->syncPermissions($permissions);
    $user->assignRole($role);

    return $user;
}

/**
 * A pending order with one unprinted round of two momos and its waiting kitchen ticket.
 *
 * @return array{0: Order, 1: OrderRound, 2: PrintJob}
 */
function waitingKitchenTicket(): array
{
    $order = Order::factory()->status(OrderStatus::Pending)->create(['table_number' => '4']);
    $round = OrderRound::factory()->create(['order_id' => $order->id]);
    $momo = Product::factory()->create(['name' => 'Chicken Momo', 'price' => 900]);
    OrderItem::factory()->create(['order_id' => $order->id, 'round_id' => $round->id, 'product_id' => $momo->id, 'price' => '900', 'quantity' => '2']);
    $printJob = PrintJob::factory()->create(['order_id' => $order->id, 'round_id' => $round->id]);

    return [$order, $round, $printJob];
}

test('the print requests page lists the open tickets with their orders and today\'s printed ones', function () {
    [$order, , $waiting] = waitingKitchenTicket();
    $failed = PrintJob::factory()->failed()->create(['order_id' => $order->id, 'kind' => PrintKind::Bill]);
    $printed = PrintJob::factory()->printed()->create(['order_id' => $order->id]);
    PrintJob::factory()->create(['order_id' => $order->id, 'print_status' => PrintStatus::Dismissed]);

    $this->actingAs(printDeskUser([OrderPermission::OrderView->value]))
        ->get(route('admin.print-requests.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Print/Admin/print-requests/Index', false)
            ->where('jobs.0.id', $waiting->id)
            ->where('jobs.1.id', $failed->id)
            ->where('jobs.1.status', 'failed')
            ->count('jobs', 2)
            ->where('recent.0.id', $printed->id)
            ->count('recent', 1)
            ->where('orders.0.id', $order->id)
            ->count('orders.0.items', 1)
            ->where('adminCounts.printRequests', 2));
});

test('people who cannot see orders cannot open print requests', function () {
    $this->actingAs(printDeskUser([]))
        ->get(route('admin.print-requests.index'))
        ->assertForbidden();
});

test('printing a waiting ticket queues it, and the printed job marks its round printed', function () {
    [, $round, $printJob] = waitingKitchenTicket();
    $printer = Mockery::mock(TicketPrinter::class);
    $printer->shouldReceive('print')->once();
    $this->app->instance(TicketPrinter::class, $printer);

    $this->actingAs(printDeskUser([OrderPermission::OrderView->value, OrderPermission::OrderEdit->value]))
        ->post(route('admin.print-requests.print', $printJob))
        ->assertRedirect()
        ->assertSessionHas('success', 'Sent to the printer');

    expect($printJob->refresh())
        ->print_status->toBe(PrintStatus::Printed)
        ->attempts->toBe(1)
        ->printed_at->not->toBeNull()
        ->and($round->refresh()->is_printed)->toBeTrue();
});

test('a printer that does not answer leaves the ticket failed under print requests', function () {
    [, $round, $printJob] = waitingKitchenTicket();
    $printer = Mockery::mock(TicketPrinter::class);
    $printer->shouldReceive('print')->andThrow(new RuntimeException('Printer offline'));
    $this->app->instance(TicketPrinter::class, $printer);
    $printJob->update(['print_status' => PrintStatus::Queued]);

    $job = new SendPrintJob($printJob);

    try {
        app()->call([$job, 'handle']);
    } catch (RuntimeException $exception) {
        $job->failed($exception);
    }

    expect($printJob->refresh())
        ->print_status->toBe(PrintStatus::Failed)
        ->error->toBe('Printer offline')
        ->and($round->refresh()->is_printed)->toBeFalse();
});

test('a job that is no longer queued is not printed again', function () {
    [, , $printJob] = waitingKitchenTicket();
    $printJob->update(['print_status' => PrintStatus::Dismissed]);
    $printer = Mockery::mock(TicketPrinter::class);
    $printer->shouldNotReceive('print');
    $this->app->instance(TicketPrinter::class, $printer);

    app()->call([new SendPrintJob($printJob), 'handle']);

    expect($printJob->refresh()->print_status)->toBe(PrintStatus::Dismissed);
});

test('done marks the ticket and its round printed without printing', function () {
    Queue::fake();
    [, $round, $printJob] = waitingKitchenTicket();

    $this->actingAs(printDeskUser([OrderPermission::OrderView->value, OrderPermission::OrderEdit->value]))
        ->post(route('admin.print-requests.done', $printJob))
        ->assertRedirect()
        ->assertSessionHas('success', 'Marked as printed');

    expect($printJob->refresh()->print_status)->toBe(PrintStatus::Printed)
        ->and($round->refresh()->is_printed)->toBeTrue();
    Queue::assertNothingPushed();
});

test('printing again a ticket that was done queues a new job for the same round', function () {
    Queue::fake();
    [$order, $round] = waitingKitchenTicket();
    $printed = PrintJob::factory()->printed()->create(['order_id' => $order->id, 'round_id' => $round->id, 'copies' => 2]);

    $this->actingAs(printDeskUser([OrderPermission::OrderView->value, OrderPermission::OrderEdit->value]))
        ->post(route('admin.print-requests.print', $printed))
        ->assertRedirect();

    $copy = PrintJob::query()->latest('id')->first();

    expect($copy->id)->not->toBe($printed->id)
        ->and($copy)
        ->round_id->toBe($round->id)
        ->copies->toBe(2)
        ->print_status->toBe(PrintStatus::Queued)
        ->and($printed->refresh()->print_status)->toBe(PrintStatus::Printed);
    Queue::assertPushed(SendPrintJob::class, 1);
});

test('only people who can edit orders can print or mark tickets done', function () {
    [, , $printJob] = waitingKitchenTicket();
    $viewer = printDeskUser([OrderPermission::OrderView->value]);

    $this->actingAs($viewer)->post(route('admin.print-requests.print', $printJob))->assertForbidden();
    $this->actingAs($viewer)->post(route('admin.print-requests.done', $printJob))->assertForbidden();

    expect($printJob->refresh()->print_status)->toBe(PrintStatus::Waiting);
});

test('paying or cancelling an order dismisses its waiting kitchen tickets but keeps cancel tickets', function () {
    [$order, , $kitchen] = waitingKitchenTicket();
    $cancelTicket = PrintJob::factory()->create(['order_id' => $order->id, 'kind' => PrintKind::Cancel]);
    $manager = printDeskUser(OrderPermission::values());

    $this->actingAs($manager)
        ->post(route('admin.orders.cancel', $order), ['reason' => 'Sold out'])
        ->assertSessionHasNoErrors();

    expect($kitchen->refresh()->print_status)->toBe(PrintStatus::Dismissed)
        ->and($cancelTicket->refresh()->print_status)->toBe(PrintStatus::Waiting);

    [$paidOrder, , $paidKitchen] = waitingKitchenTicket();
    $paidOrder->update(['total_amount' => 1800]);
    $bill = PrintJob::factory()->failed()->create(['order_id' => $paidOrder->id, 'kind' => PrintKind::Bill]);
    $receipt = PrintJob::factory()->create(['order_id' => $paidOrder->id, 'kind' => PrintKind::Receipt]);

    $this->actingAs($manager)
        ->post(route('admin.orders.payment', $paidOrder), ['cash' => 1800, 'card' => null, 'paypay' => null])
        ->assertSessionHasNoErrors();

    expect($paidKitchen->refresh()->print_status)->toBe(PrintStatus::Dismissed)
        ->and($bill->refresh()->print_status)->toBe(PrintStatus::Dismissed)
        ->and($receipt->refresh()->print_status)->toBe(PrintStatus::Waiting);
});

test('the ticket text lists the round\'s dishes, and a bill adds prices and the total', function () {
    [$order, , $kitchen] = waitingKitchenTicket();
    $bill = PrintJob::factory()->create(['order_id' => $order->id, 'kind' => PrintKind::Bill]);

    $kitchenText = app(TicketText::class)->render($kitchen);
    $billText = app(TicketText::class)->render($bill);

    expect($kitchenText)->toContain('KITCHEN', 'Table 4', '2 x Chicken Momo')
        ->not->toContain('¥')
        ->and($billText)->toContain('GUEST BILL', '¥1,800', 'TOTAL');
});

test('a print request queues a print job for the order', function () {
    Queue::fake();
    $order = Order::factory()->create();

    $this->actingAs(printDeskUser(OrderPermission::values()))
        ->post(route('admin.print-requests.store', $order), ['copies' => 2])
        ->assertRedirect();

    expect(PrintJob::sole())
        ->order_id->toBe($order->id)
        ->kind->toBe(PrintKind::Bill)
        ->copies->toBe(2)
        ->print_status->toBe(PrintStatus::Queued);

    Queue::assertPushed(SendPrintJob::class);

    $this->actingAs(printDeskUser([OrderPermission::OrderView->value]))
        ->post(route('admin.print-requests.store', $order))
        ->assertForbidden();
});

test('a printed kitchen ticket marks the rounds printed, all of them or just the one asked for', function () {
    $order = Order::factory()->create();
    [$first, $second] = OrderRound::factory()->count(2)->create(['order_id' => $order->id, 'is_printed' => false]);

    $this->actingAs(printDeskUser(OrderPermission::values()))
        ->post(route('admin.print-requests.store', $order), ['kind' => 'kitchen', 'round_id' => $first->id, 'copies' => 2])
        ->assertRedirect();

    expect($first->refresh()->is_printed)->toBeTrue()
        ->and($second->refresh()->is_printed)->toBeFalse()
        ->and(PrintJob::sole()->print_status)->toBe(PrintStatus::Printed);

    $this->actingAs(printDeskUser(OrderPermission::values()))
        ->post(route('admin.print-requests.store', $order), ['kind' => 'kitchen'])
        ->assertRedirect();

    expect($second->refresh()->is_printed)->toBeTrue();
});

test('a print request validates the kind, the round and the copies', function () {
    $order = Order::factory()->create();
    $otherRound = OrderRound::factory()->create();

    $this->actingAs(printDeskUser(OrderPermission::values()))
        ->post(route('admin.print-requests.store', $order), ['kind' => 'menu', 'round_id' => $otherRound->id, 'copies' => 10])
        ->assertSessionHasErrors(['kind', 'round_id', 'copies']);
});

test('printing a ticket that is already on the queue does not queue it twice', function () {
    Queue::fake();
    [, , $printJob] = waitingKitchenTicket();
    $printJob->update(['print_status' => PrintStatus::Queued]);

    $this->actingAs(printDeskUser(OrderPermission::values()))
        ->post(route('admin.print-requests.print', $printJob))
        ->assertRedirect();

    expect(PrintJob::count())->toBe(1);
    Queue::assertNothingPushed();
});

test('a ticket marked done while the printer retries stays printed when the retries run out', function () {
    [, , $printJob] = waitingKitchenTicket();
    $printJob->update(['print_status' => PrintStatus::Queued]);
    $job = new SendPrintJob($printJob);

    app(PrintJobService::class)->markPrinted($printJob);
    $job->failed(new RuntimeException('Printer offline'));

    expect($printJob->refresh())
        ->print_status->toBe(PrintStatus::Printed)
        ->error->toBeNull();
});

test('tickets of a deleted order or a removed round leave print requests and are not printed', function () {
    [$order, , $deletedOrderTicket] = waitingKitchenTicket();
    [, $emptiedRound, $removedRoundTicket] = waitingKitchenTicket();
    $printer = Mockery::mock(TicketPrinter::class);
    $printer->shouldNotReceive('print');
    $this->app->instance(TicketPrinter::class, $printer);

    $order->delete();
    $emptiedRound->delete();

    $this->actingAs(printDeskUser([OrderPermission::OrderView->value]))
        ->get(route('admin.print-requests.index'))
        ->assertInertia(fn (AssertableInertia $page) => $page->has('jobs', 0));

    foreach ([$deletedOrderTicket, $removedRoundTicket] as $printJob) {
        $printJob->update(['print_status' => PrintStatus::Queued]);
        app()->call([new SendPrintJob($printJob), 'handle']);

        expect($printJob->refresh()->print_status)->toBe(PrintStatus::Dismissed);
    }

    expect(app(PrintJobRepository::class)->openCount())->toBe(0);
});
