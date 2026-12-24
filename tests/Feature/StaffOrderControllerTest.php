<?php

use App\Models\User;
use App\Modules\CMS\Models\Configuration;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Enums\PrintStatus;
use App\Modules\Print\Jobs\SendPrintJob;
use App\Modules\Print\Models\PrintJob;
use App\Modules\Product\Models\Product;
use App\Modules\User\Enums\UserStatus;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia;

function orderingStaff(): User
{
    $user = User::factory()->staff()->create();
    $user->profile->update(['status' => UserStatus::Active]);

    return $user;
}

test('sending a round opens an order priced from the products', function () {
    Queue::fake();
    $staff = orderingStaff();
    $curry = Product::factory()->create(['price' => 1200]);
    $naan = Product::factory()->create(['price' => 350]);

    $this->actingAs($staff)
        ->from('/')
        ->post(route('orders.store'), [
            'table_number' => '5',
            'lines' => [
                ['product_id' => $curry->id, 'quantity' => 2],
                ['product_id' => $naan->id, 'quantity' => 1],
            ],
        ])
        ->assertRedirect('/');

    $order = Order::sole();
    $round = OrderRound::sole();

    expect($order)
        ->table_number->toBe('5')
        ->order_type->toBe('restaurant')
        ->order_status->toBe(OrderStatus::Pending)
        ->user_id->toBe($staff->id)
        ->and((float) $order->total_amount)->toBe(2750.0)
        ->and($round)
        ->order_id->toBe($order->id)
        ->table_number->toBe('5')
        ->user_id->toBe($staff->id)
        ->and($round->items->map->only('product_id', 'price', 'quantity')->all())->toEqual([
            ['product_id' => $curry->id, 'price' => '1200', 'quantity' => '2'],
            ['product_id' => $naan->id, 'price' => '350', 'quantity' => '1'],
        ])
        ->and(PrintJob::sole())
        ->order_id->toBe($order->id)
        ->round_id->toBe($round->id)
        ->kind->toBe(PrintKind::Kitchen)
        ->print_status->toBe(PrintStatus::Queued);

    Queue::assertPushed(SendPrintJob::class, fn (SendPrintJob $job): bool => $job->printJob->round_id === $round->id);
});

test('a second round is added to the table\'s running order', function () {
    $staff = orderingStaff();
    $curry = Product::factory()->create(['price' => 1000]);
    $payload = ['table_number' => '2', 'lines' => [['product_id' => $curry->id, 'quantity' => 1]]];

    $this->actingAs($staff)->post(route('orders.store'), $payload);
    $this->actingAs($staff)->post(route('orders.store'), $payload);

    $order = Order::sole();

    expect($order->rounds)->toHaveCount(2)
        ->and($order->items)->toHaveCount(2)
        ->and((float) $order->total_amount)->toBe(2000.0);
});

test('a finished order is not reused: the table starts a new one', function () {
    $staff = orderingStaff();
    $curry = Product::factory()->create(['price' => 1000]);
    $done = Order::factory()->create(['table_number' => '2', 'order_status' => OrderStatus::Completed]);

    $this->actingAs($staff)->post(route('orders.store'), [
        'table_number' => '2',
        'lines' => [['product_id' => $curry->id, 'quantity' => 1]],
    ]);

    expect(Order::count())->toBe(2)
        ->and(OrderRound::sole()->order_id)->not->toBe($done->id);
});

test('take out rounds create a takeout order', function () {
    $curry = Product::factory()->create(['price' => 1000]);

    $this->actingAs(orderingStaff())->post(route('orders.store'), [
        'table_number' => 'Take Out',
        'lines' => [['product_id' => $curry->id, 'quantity' => 1]],
    ]);

    expect(Order::sole()->order_type)->toBe('takeout');
});

test('free products are recorded at zero', function () {
    $curry = Product::factory()->create(['price' => 0]);

    $this->actingAs(orderingStaff())->post(route('orders.store'), [
        'table_number' => '1',
        'lines' => [['product_id' => $curry->id, 'quantity' => 3]],
    ]);

    expect((float) Order::sole()->total_amount)->toBe(0.0);
});

test('a round must be valid', function (array $payload, string $error) {
    $this->actingAs(orderingStaff())
        ->post(route('orders.store'), $payload)
        ->assertSessionHasErrors($error);

    expect(Order::count())->toBe(0);
})->with([
    'no table' => [['lines' => [['product_id' => 1, 'quantity' => 1]]], 'table_number'],
    'no lines' => [['table_number' => '1', 'lines' => []], 'lines'],
    'unknown product' => [['table_number' => '1', 'lines' => [['product_id' => 999999, 'quantity' => 1]]], 'lines.0.product_id'],
    'zero quantity' => [['table_number' => '1', 'lines' => [['product_id' => 1, 'quantity' => 0]]], 'lines.0.quantity'],
]);

test('a product removed from the menu cannot be sent', function () {
    $removed = Product::factory()->create();
    $removed->delete();

    $this->actingAs(orderingStaff())
        ->post(route('orders.store'), ['table_number' => '1', 'lines' => [['product_id' => $removed->id, 'quantity' => 1]]])
        ->assertSessionHasErrors('lines.0.product_id');

    expect(Order::count())->toBe(0);
});

test('guests cannot send rounds', function () {
    $this->post(route('orders.store'), ['table_number' => '1'])
        ->assertRedirect(route('login'));
});

test('admin users can send rounds too', function () {
    $admin = User::factory()->admin()->create();
    $admin->profile->update(['status' => UserStatus::Active]);
    $curry = Product::factory()->create();

    $this->actingAs($admin)
        ->from('/')
        ->post(route('orders.store'), [
            'table_number' => '1',
            'lines' => [['product_id' => $curry->id, 'quantity' => 1]],
        ])
        ->assertRedirect('/');

    expect(Order::sole()->user_id)->toBe($admin->id);
});

test('the order history lists running orders and the rest of today\'s, newest first', function () {
    $running = Order::factory()->create(['order_status' => OrderStatus::Prepare]);
    $runningRound = OrderRound::factory()->create(['order_id' => $running->id]);

    $finishedToday = Order::factory()->create(['order_status' => OrderStatus::Completed]);
    $finishedRound = OrderRound::factory()->create(['order_id' => $finishedToday->id]);

    $finishedEarlier = Order::factory()->create(['order_status' => OrderStatus::Completed]);
    $finishedEarlier->forceFill(['created_at' => now()->subDays(2)])->save();
    OrderRound::factory()->create(['order_id' => $finishedEarlier->id]);

    $this->actingAs(orderingStaff())
        ->get(route('orders.index'))
        ->assertOk()
        ->assertInertia(function (AssertableInertia $page) use ($runningRound, $finishedRound) {
            $page->component('Order/Frontend/orders/Index', false);
            $props = $page->toArray()['props'];
            $rounds = collect($props['rounds']);

            expect($rounds->pluck('id')->all())->toBe([$finishedRound->id, $runningRound->id])
                ->and($rounds->pluck('open')->all())->toBe([false, true])
                ->and($props)->toHaveKeys(['staff', 'tables', 'categories', 'items']);
        });
});

test('guests cannot open the order history', function () {
    $this->get(route('orders.index'))->assertRedirect(route('login'));
});

test('pending staff cannot open the order history', function () {
    $staff = User::factory()->staff()->create();
    $staff->profile->update(['status' => UserStatus::Pending]);

    $this->actingAs($staff)->get(route('orders.index'))->assertRedirect(route('pending'));
});

test('a round waits for a manual print when kitchen tickets do not print automatically', function () {
    Configuration::factory()->create(['auto_print_kitchen' => false]);
    $product = Product::factory()->create(['price' => 500]);

    $this->actingAs(orderingStaff())
        ->post(route('orders.store'), [
            'table_number' => '3',
            'lines' => [['product_id' => $product->id, 'quantity' => 1]],
        ]);

    expect(PrintJob::sole()->print_status)->toBe(PrintStatus::Waiting)
        ->and(OrderRound::sole()->is_printed)->toBeFalse();
});
