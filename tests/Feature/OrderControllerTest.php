<?php

use App\Models\User;
use App\Modules\Auth\Enums\PermissionEnum;
use App\Modules\Order\Enums\OrderPermission;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\PaymentStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Product\Models\Product;
use App\Modules\User\Enums\UserStatus;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(OrderPermission::values())->each(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
});

function orderManager(): User
{
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $role = Role::firstOrCreate(['name' => 'Order Manager Test Role']);
    $role->givePermissionTo(OrderPermission::values());
    $user->assignRole($role);

    return $user;
}

function orderViewer(): User
{
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $role = Role::firstOrCreate(['name' => 'Order Viewer Test Role']);
    $role->givePermissionTo(OrderPermission::OrderView->value);
    $user->assignRole($role);

    return $user;
}

/**
 * @return array<string, mixed>
 */
function validOrderPayload(array $overrides = []): array
{
    return array_merge([
        'order_status' => 'completed',
        'payment_status' => 'paid',
        'table_number' => '7',
        'payment_method' => 'mixed',
        'paid_amount' => '1500.00',
        'card_amount' => '1000.00',
        'cash_amount' => '500.00',
        'paypay_amount' => '',
    ], $overrides);
}

test('the order tables have the requested and default columns', function () {
    $defaults = ['status', 'is_archive', 'created_by', 'updated_by', 'deleted_by', 'created_at', 'updated_at', 'deleted_at'];

    expect(Schema::hasColumns('orders', [
        'id', 'tracking_number', 'user_id', 'order_type', 'table_number', 'total_amount', 'paid_amount', 'payment_method',
        'card_amount', 'cash_amount', 'paypay_amount', 'payment_status', 'order_status', 'order_date', 'print_request', ...$defaults,
    ]))->toBeTrue()
        ->and(Schema::hasColumns('order_rounds', ['id', 'user_id', 'order_id', 'table_number', 'is_printed', ...$defaults]))->toBeTrue()
        ->and(Schema::hasColumns('order_items', ['id', 'user_id', 'order_id', 'round_id', 'product_id', 'price', 'quantity', ...$defaults]))->toBeTrue();
});

test('a new order gets the database defaults, a tracking number and an order date', function () {
    $order = Order::create(['table_number' => '4'])->refresh();

    expect($order->order_type)->toBe('restaurant')
        ->and($order->payment_status)->toBe(PaymentStatus::Unpaid)
        ->and($order->order_status)->toBe(OrderStatus::Pending)
        ->and($order->print_request)->toBeFalse()
        ->and($order->tracking_number)->toStartWith('ORD-')
        ->and($order->order_date)->not->toBeNull();
});

test('new orders get sequential tracking numbers from the helper', function () {
    $prefix = 'ORD-'.date('dmy').'-';

    $first = Order::create(['table_number' => '4']);
    $second = Order::create(['table_number' => '5']);

    expect($first->tracking_number)->toBe($prefix.'000001')
        ->and($second->tracking_number)->toBe($prefix.'000002');
});

test('order permissions are registered with the application permission list', function () {
    expect(PermissionEnum::all())->toContain(...OrderPermission::values());
});

test('guests are redirected away from the orders index', function () {
    $this->get(route('admin.orders.index'))->assertRedirect();
});

test('users without permission cannot view orders', function () {
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);

    $this->actingAs($user)->get(route('admin.orders.index'))->assertForbidden();
});

test('managers can list orders newest first, excluding archived ones, with status counts', function () {
    $older = Order::factory()->create(['order_date' => now()->subHour()]);
    $newer = Order::factory()->status(OrderStatus::Completed)->create(['order_date' => now()]);
    Order::factory()->create(['is_archive' => true]);
    OrderItem::factory()->count(2)->create(['order_id' => $newer->id]);

    $this->actingAs(orderViewer())
        ->get(route('admin.orders.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Order/Admin/orders/Index', false)
            ->has('orders.data', 2)
            ->where('orders.data.0.id', $newer->id)
            ->where('orders.data.0.items_count', 2)
            ->where('orders.data.1.id', $older->id)
            ->where('stats.pending', 1)
            ->where('stats.completed', 1)
            ->where('stats.canceled', 0)
            ->has('orderStatuses', 5)
            ->has('paymentStatuses', 2));
});

test('the index can be filtered by order status, payment status and searched', function () {
    Order::factory()->create(['tracking_number' => 'ORD-AAA', 'table_number' => '3']);
    Order::factory()->paid()->create(['tracking_number' => 'ORD-BBB', 'table_number' => '12']);
    Order::factory()->status(OrderStatus::Canceled)->create(['tracking_number' => 'ORD-CCC']);

    $this->actingAs(orderViewer())
        ->get(route('admin.orders.index', ['payment_status' => 'paid']))
        ->assertInertia(fn ($page) => $page->has('orders.data', 1)->where('orders.data.0.tracking_number', 'ORD-BBB'));

    $this->actingAs(orderViewer())
        ->get(route('admin.orders.index', ['order_status' => 'canceled']))
        ->assertInertia(fn ($page) => $page->has('orders.data', 1)->where('orders.data.0.tracking_number', 'ORD-CCC'));

    $this->actingAs(orderViewer())
        ->get(route('admin.orders.index', ['search' => '12']))
        ->assertInertia(fn ($page) => $page->has('orders.data', 1)->where('orders.data.0.tracking_number', 'ORD-BBB'));
});

test('the index ignores unknown sort columns', function () {
    Order::factory()->count(2)->create();

    $this->actingAs(orderViewer())
        ->get(route('admin.orders.index', ['sort_by' => 'password', 'sort_direction' => 'sideways']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('orders.data', 2));
});

test('the show page lists the rounds and their items with subtotals', function () {
    $product = Product::factory()->create(['name' => 'Chicken Momo']);
    $order = Order::factory()->create();
    $staff = User::factory()->create(['name' => 'Asha']);
    $round = OrderRound::factory()->create(['order_id' => $order->id, 'user_id' => $staff->id]);
    OrderItem::factory()->create([
        'order_id' => $order->id,
        'round_id' => $round->id,
        'product_id' => $product->id,
        'price' => '450',
        'quantity' => '3',
    ]);

    $this->actingAs(orderViewer())
        ->get(route('admin.orders.show', $order))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Order/Admin/orders/Show', false)
            ->where('order.id', $order->id)
            ->has('order.rounds', 1)
            ->where('order.rounds.0.id', $round->id)
            ->where('order.rounds.0.staff', 'Asha')
            ->has('order.items', 1)
            ->where('order.items.0.round_id', $round->id)
            ->where('order.items.0.product_name', 'Chicken Momo')
            ->where('order.items.0.subtotal', fn ($subtotal) => (float) $subtotal === 1350.0));
});

test('the edit page renders for editors only', function () {
    $order = Order::factory()->create();

    $this->actingAs(orderManager())
        ->get(route('admin.orders.edit', $order))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Order/Admin/orders/Edit', false)->where('order.id', $order->id));

    $this->actingAs(orderViewer())->get(route('admin.orders.edit', $order))->assertForbidden();
});

test('an order status and payment can be updated', function () {
    $order = Order::factory()->create(['table_number' => '1']);
    $user = orderManager();

    $this->actingAs($user)
        ->from(route('admin.orders.show', $order))
        ->put(route('admin.orders.update', $order), validOrderPayload())
        ->assertRedirect(route('admin.orders.show', $order))
        ->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->order_status)->toBe(OrderStatus::Completed)
        ->and($order->payment_status)->toBe(PaymentStatus::Paid)
        ->and($order->table_number)->toBe('7')
        ->and($order->payment_method)->toBe('mixed')
        ->and($order->paid_amount)->toBe('1500.00')
        ->and($order->card_amount)->toBe('1000.00')
        ->and($order->cash_amount)->toBe('500.00')
        ->and($order->paypay_amount)->toBeNull()
        ->and($order->updated_by)->toBe($user->id);
});

test('updating an order validates its input', function (array $overrides, string $field) {
    $order = Order::factory()->create();

    $this->actingAs(orderManager())
        ->put(route('admin.orders.update', $order), validOrderPayload($overrides))
        ->assertSessionHasErrors($field);
})->with([
    'unknown order status' => [['order_status' => 'shipped'], 'order_status'],
    'missing payment status' => [['payment_status' => ''], 'payment_status'],
    'unknown payment method' => [['payment_method' => 'bitcoin'], 'payment_method'],
    'negative amount' => [['cash_amount' => '-5'], 'cash_amount'],
    'non-numeric amount' => [['paid_amount' => 'lots'], 'paid_amount'],
]);

test('users without edit permission cannot update orders', function () {
    $order = Order::factory()->create();

    $this->actingAs(orderViewer())
        ->put(route('admin.orders.update', $order), validOrderPayload())
        ->assertForbidden();

    expect($order->refresh()->order_status)->toBe(OrderStatus::Pending);
});

test('deleting an order soft deletes its rounds and items too', function () {
    $order = Order::factory()->create();
    $round = OrderRound::factory()->create(['order_id' => $order->id]);
    $item = OrderItem::factory()->create(['order_id' => $order->id, 'round_id' => $round->id]);

    $this->actingAs(orderManager())
        ->delete(route('admin.orders.destroy', $order))
        ->assertRedirect(route('admin.orders.index'));

    $this->assertSoftDeleted($order);
    $this->assertSoftDeleted($round);
    $this->assertSoftDeleted($item);
});

test('users without delete permission cannot delete orders', function () {
    $order = Order::factory()->create();

    $this->actingAs(orderViewer())
        ->delete(route('admin.orders.destroy', $order))
        ->assertForbidden();

    $this->assertNotSoftDeleted($order);
});

test('a print can be requested for an order', function () {
    $order = Order::factory()->create();

    $this->actingAs(orderManager())
        ->post(route('admin.orders.print-request', $order))
        ->assertRedirect();

    expect($order->refresh()->print_request)->toBeTrue();

    $this->actingAs(orderViewer())
        ->post(route('admin.orders.print-request', $order))
        ->assertForbidden();
});

test('rounds and items are linked through the round_id column', function () {
    $round = OrderRound::factory()->create();
    $item = OrderItem::factory()->create(['order_id' => $round->order_id, 'round_id' => $round->id]);

    expect($round->items->pluck('id')->all())->toBe([$item->id])
        ->and($item->round->is($round))->toBeTrue()
        ->and($round->order->items->pluck('id')->all())->toBe([$item->id]);
});

test('a kitchen print marks the rounds printed, all of them or just the one asked for', function () {
    $order = Order::factory()->create();
    [$first, $second] = OrderRound::factory()->count(2)->create(['order_id' => $order->id, 'is_printed' => false]);

    $this->actingAs(orderManager())
        ->post(route('admin.orders.print-request', $order), ['kind' => 'kitchen', 'round_id' => $first->id, 'copies' => 2])
        ->assertRedirect();

    expect($first->refresh()->is_printed)->toBeTrue()
        ->and($second->refresh()->is_printed)->toBeFalse()
        ->and($order->refresh()->print_request)->toBeTrue();

    $this->actingAs(orderManager())
        ->post(route('admin.orders.print-request', $order), ['kind' => 'kitchen'])
        ->assertRedirect();

    expect($second->refresh()->is_printed)->toBeTrue();
});

test('a print request validates the kind, the round and the copies', function () {
    $order = Order::factory()->create();
    $otherRound = OrderRound::factory()->create();

    $this->actingAs(orderManager())
        ->post(route('admin.orders.print-request', $order), ['kind' => 'menu', 'round_id' => $otherRound->id, 'copies' => 10])
        ->assertSessionHasErrors(['kind', 'round_id', 'copies']);
});

test('taking a payment completes the order and records each method', function () {
    $order = Order::factory()->create(['total_amount' => 4500]);
    $round = OrderRound::factory()->create(['order_id' => $order->id, 'is_printed' => false]);

    $this->actingAs(orderManager())
        ->post(route('admin.orders.payment', $order), ['cash' => 2000, 'card' => 2500, 'paypay' => null])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->order_status)->toBe(OrderStatus::Completed)
        ->and($order->payment_status)->toBe(PaymentStatus::Paid)
        ->and((int) $order->cash_amount)->toBe(2000)
        ->and((int) $order->card_amount)->toBe(2500)
        ->and((int) $order->paypay_amount)->toBe(0)
        ->and((int) $order->paid_amount)->toBe(4500)
        ->and($order->payment_method)->toBe('mixed')
        ->and($order->paid_at)->not->toBeNull()
        ->and($round->refresh()->is_printed)->toBeTrue();
});

test('a single payment method is stored as that method', function () {
    $order = Order::factory()->create(['total_amount' => 1200]);

    $this->actingAs(orderManager())
        ->post(route('admin.orders.payment', $order), ['card' => 1200])
        ->assertSessionHasNoErrors();

    expect($order->refresh()->payment_method)->toBe('card');
});

test('the payment amounts must add up to the order total', function () {
    $order = Order::factory()->create(['total_amount' => 3000]);

    $this->actingAs(orderManager())
        ->post(route('admin.orders.payment', $order), ['cash' => 1000, 'card' => 1000])
        ->assertSessionHasErrors(['cash' => 'The amounts must add up to the order total.']);

    expect($order->refresh()->payment_status)->toBe(PaymentStatus::Unpaid);
});

test('changing a payment keeps the first paid time', function () {
    $order = Order::factory()->create(['total_amount' => 1000]);

    $this->actingAs(orderManager())->post(route('admin.orders.payment', $order), ['cash' => 1000]);
    $paidAt = $order->refresh()->paid_at;

    $this->travel(5)->minutes();
    $this->actingAs(orderManager())->post(route('admin.orders.payment', $order), ['paypay' => 1000]);

    expect($order->refresh()->paid_at->equalTo($paidAt))->toBeTrue()
        ->and($order->payment_method)->toBe('paypay')
        ->and((int) $order->cash_amount)->toBe(0);
});

test('a paid order can be marked unpaid again', function () {
    $order = Order::factory()->create(['total_amount' => 1000]);
    $this->actingAs(orderManager())->post(route('admin.orders.payment', $order), ['cash' => 1000]);

    $this->actingAs(orderManager())
        ->delete(route('admin.orders.payment.destroy', $order))
        ->assertRedirect();

    $order->refresh();

    expect($order->payment_status)->toBe(PaymentStatus::Unpaid)
        ->and($order->order_status)->toBe(OrderStatus::Pending)
        ->and($order->paid_at)->toBeNull()
        ->and($order->payment_method)->toBeNull();
});

test('an order is cancelled with one of the listed reasons', function () {
    $order = Order::factory()->create();

    $this->actingAs(orderManager())
        ->post(route('admin.orders.cancel', $order), ['reason' => 'Because'])
        ->assertSessionHasErrors('reason');

    $this->actingAs(orderManager())
        ->post(route('admin.orders.cancel', $order), ['reason' => 'Sold out'])
        ->assertSessionHasNoErrors();

    expect($order->refresh()->order_status)->toBe(OrderStatus::Canceled)
        ->and($order->cancel_reason)->toBe('Sold out');
});

test('a cancel request can be declined', function () {
    $order = Order::factory()->status(OrderStatus::CancelRequest)->create();

    $this->actingAs(orderManager())
        ->post(route('admin.orders.decline-cancel', $order))
        ->assertRedirect();

    expect($order->refresh()->order_status)->toBe(OrderStatus::Pending);
});

test('viewers cannot take payments, cancel or edit items', function () {
    $order = Order::factory()->create(['total_amount' => 1000]);
    $item = OrderItem::factory()->create(['order_id' => $order->id]);

    $this->actingAs(orderViewer())->post(route('admin.orders.payment', $order), ['cash' => 1000])->assertForbidden();
    $this->actingAs(orderViewer())->post(route('admin.orders.cancel', $order), ['reason' => 'Sold out'])->assertForbidden();
    $this->actingAs(orderViewer())
        ->put(route('admin.orders.items.update', $order), ['items' => [['id' => $item->id, 'quantity' => 1]]])
        ->assertForbidden();
});

test('editing quantities updates the total, removes zero lines and empty rounds', function () {
    $order = Order::factory()->create(['total_amount' => 0]);
    [$kept, $emptied] = OrderRound::factory()->count(2)->create(['order_id' => $order->id]);
    $changed = OrderItem::factory()->create(['order_id' => $order->id, 'round_id' => $kept->id, 'price' => '500', 'quantity' => '1']);
    $removed = OrderItem::factory()->create(['order_id' => $order->id, 'round_id' => $emptied->id, 'price' => '800', 'quantity' => '2']);

    $this->actingAs(orderManager())
        ->put(route('admin.orders.items.update', $order), ['items' => [
            ['id' => $changed->id, 'quantity' => 3],
            ['id' => $removed->id, 'quantity' => 0],
        ]])
        ->assertSessionHasNoErrors();

    expect((int) $changed->refresh()->quantity)->toBe(3)
        ->and((int) $order->refresh()->total_amount)->toBe(1500);

    $this->assertSoftDeleted($removed);
    $this->assertSoftDeleted($emptied);
    $this->assertNotSoftDeleted($kept);
});

test('items of another order cannot be edited', function () {
    $order = Order::factory()->create();
    $foreign = OrderItem::factory()->create();

    $this->actingAs(orderManager())
        ->put(route('admin.orders.items.update', $order), ['items' => [['id' => $foreign->id, 'quantity' => 1]]])
        ->assertSessionHasErrors('items.0.id');
});

test('the pending list holds every open order with item quantities, oldest first', function () {
    $older = Order::factory()->status(OrderStatus::Pending)->create(['order_date' => now()->subHour()]);
    $request = Order::factory()->status(OrderStatus::CancelRequest)->create(['order_date' => now()]);
    Order::factory()->status(OrderStatus::Completed)->create();
    OrderItem::factory()->create(['order_id' => $older->id, 'quantity' => '2']);
    OrderItem::factory()->create(['order_id' => $older->id, 'quantity' => '3']);

    $this->actingAs(orderManager())
        ->get(route('admin.orders.index', ['order_status' => 'pending']))
        ->assertInertia(fn ($page) => $page
            ->where('orders.data.0.id', $older->id)
            ->where('orders.data.0.items_quantity', 5)
            ->where('orders.data.1.id', $request->id)
            ->has('orders.data', 2)
            ->has('cancelReasons', 4));
});

test('completed orders are listed by paid date and can be filtered by period and staff', function () {
    $staff = User::factory()->admin()->create();
    $today = Order::factory()->status(OrderStatus::Completed)->create(['paid_at' => now(), 'user_id' => $staff->id]);
    $lastMonth = Order::factory()->status(OrderStatus::Completed)->create(['paid_at' => now()->subDays(40), 'order_date' => now()->subDays(40)]);

    $this->actingAs(orderManager())
        ->get(route('admin.orders.index', ['order_status' => 'completed']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.period', '7')
            ->has('orders.data', 1)
            ->where('orders.data.0.id', $today->id));

    $this->actingAs(orderManager())
        ->get(route('admin.orders.index', ['order_status' => 'completed', 'period' => '90']))
        ->assertInertia(fn ($page) => $page->has('orders.data', 2));

    $this->actingAs(orderManager())
        ->get(route('admin.orders.index', ['order_status' => 'completed', 'period' => '90', 'staff' => $staff->id]))
        ->assertInertia(fn ($page) => $page
            ->has('orders.data', 1)
            ->where('orders.data.0.id', $today->id)
            ->where('staff.0.id', $staff->id));

    $this->actingAs(orderManager())
        ->get(route('admin.orders.index', [
            'order_status' => 'completed',
            'period' => 'custom',
            'from' => now()->subDays(45)->toDateString(),
            'to' => now()->subDays(35)->toDateString(),
        ]))
        ->assertInertia(fn ($page) => $page->has('orders.data', 1)->where('orders.data.0.id', $lastMonth->id));
});

test('orders can be searched by the staff member name', function () {
    $staff = User::factory()->admin()->create(['name' => 'Rina Sato']);
    $order = Order::factory()->create(['user_id' => $staff->id]);
    Order::factory()->create();

    $this->actingAs(orderManager())
        ->get(route('admin.orders.index', ['search' => 'Rina']))
        ->assertInertia(fn ($page) => $page->has('orders.data', 1)->where('orders.data.0.id', $order->id));
});

test('deleting from a filtered list returns to that list', function () {
    $order = Order::factory()->status(OrderStatus::Canceled)->create();
    $list = route('admin.orders.index', ['order_status' => 'canceled']);

    $this->actingAs(orderManager())
        ->from($list)
        ->delete(route('admin.orders.destroy', $order))
        ->assertRedirect($list);
});

test('adding Uber sales stores a completed, paid Uber order for that day', function () {
    $manager = orderManager();

    $this->actingAs($manager)
        ->post(route('admin.transactions.uber.store'), [
            'date' => now()->subDay()->toDateString(),
            'card' => 12000,
            'paypay' => 3000,
            'cash' => null,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $order = Order::query()->where('order_type', 'uber')->sole();

    expect($order->tracking_number)->toStartWith('ORD-')
        ->and($order->table_number)->toBeNull()
        ->and($order->user_id)->toBe($manager->id)
        ->and($order->order_status)->toBe(OrderStatus::Completed)
        ->and($order->payment_status)->toBe(PaymentStatus::Paid)
        ->and((int) $order->total_amount)->toBe(15000)
        ->and((int) $order->paid_amount)->toBe(15000)
        ->and((int) $order->card_amount)->toBe(12000)
        ->and((int) $order->paypay_amount)->toBe(3000)
        ->and((int) $order->cash_amount)->toBe(0)
        ->and($order->payment_method)->toBe('mixed')
        ->and($order->paid_at->toDateTimeString())->toBe(now()->subDay()->setTime(21, 0)->toDateTimeString())
        ->and($order->order_date->equalTo($order->paid_at))->toBeTrue()
        ->and($order->items()->count())->toBe(0);
});

test('Uber sales need a past or present date and at least one amount', function (array $input, string $field) {
    $this->actingAs(orderManager())
        ->post(route('admin.transactions.uber.store'), $input)
        ->assertSessionHasErrors($field);

    expect(Order::query()->count())->toBe(0);
})->with([
    'no amount' => [['date' => '2026-01-01', 'card' => 0, 'paypay' => null, 'cash' => ''], 'card'],
    'future date' => [['date' => '2999-01-01', 'cash' => 1000], 'date'],
    'missing date' => [['cash' => 1000], 'date'],
    'negative amount' => [['date' => '2026-01-01', 'cash' => -5], 'cash'],
]);

test('viewers can list transactions but cannot add Uber sales', function () {
    $this->actingAs(orderViewer())
        ->get(route('admin.transactions.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Order/Admin/transactions/Index', false)
            ->where('canAddUberSales', false));

    $this->actingAs(orderViewer())
        ->post(route('admin.transactions.uber.store'), ['date' => now()->toDateString(), 'cash' => 1000])
        ->assertForbidden();
});

test('transactions list completed orders in the period with totals per payment method', function () {
    $restaurant = Order::factory()->status(OrderStatus::Completed)->create([
        'order_type' => 'restaurant', 'total_amount' => 4000, 'cash_amount' => 1000, 'card_amount' => 3000, 'paid_at' => now(),
    ]);
    $uber = Order::factory()->status(OrderStatus::Completed)->create([
        'order_type' => 'uber', 'table_number' => null, 'total_amount' => 9000, 'paypay_amount' => 9000, 'paid_at' => now()->subDay(),
    ]);
    Order::factory()->status(OrderStatus::Completed)->create(['total_amount' => 500, 'paid_at' => now()->subDays(30)]);
    Order::factory()->status(OrderStatus::Pending)->create(['total_amount' => 700]);

    $this->actingAs(orderViewer())
        ->get(route('admin.transactions.index'))
        ->assertInertia(fn ($page) => $page
            ->where('filters.period', '7')
            ->has('transactions.data', 2)
            ->where('transactions.data.0.id', $restaurant->id)
            ->where('transactions.data.1.id', $uber->id)
            ->where('totals', ['total' => 13000, 'cash' => 1000, 'card' => 3000, 'paypay' => 9000]));

    $this->actingAs(orderViewer())
        ->get(route('admin.transactions.index', ['channel' => 'uber']))
        ->assertInertia(fn ($page) => $page
            ->has('transactions.data', 1)
            ->where('transactions.data.0.id', $uber->id)
            ->where('totals.total', 9000));

    $this->actingAs(orderViewer())
        ->get(route('admin.transactions.index', ['channel' => 'restaurant', 'period' => '90']))
        ->assertInertia(fn ($page) => $page->has('transactions.data', 2)->where('totals.total', 4500));
});

test('transactions can be searched by order ID and sorted, and the search leaves the totals alone', function () {
    $small = Order::factory()->status(OrderStatus::Completed)->create(['tracking_number' => 'ORD-111', 'total_amount' => 100, 'paid_at' => now()]);
    $large = Order::factory()->status(OrderStatus::Completed)->create(['tracking_number' => 'ORD-222', 'total_amount' => 900, 'paid_at' => now()]);

    $this->actingAs(orderViewer())
        ->get(route('admin.transactions.index', ['search' => '222']))
        ->assertInertia(fn ($page) => $page
            ->has('transactions.data', 1)
            ->where('transactions.data.0.id', $large->id)
            ->where('totals.total', 1000));

    $this->actingAs(orderViewer())
        ->get(route('admin.transactions.index', ['sort_by' => 'total_amount', 'sort_direction' => 'asc']))
        ->assertInertia(fn ($page) => $page->where('transactions.data.0.id', $small->id));
});

test('Uber sales show among the completed orders', function () {
    $this->actingAs(orderManager())
        ->post(route('admin.transactions.uber.store'), ['date' => now()->toDateString(), 'cash' => 2500]);

    $this->actingAs(orderManager())
        ->get(route('admin.orders.index', ['order_status' => 'completed']))
        ->assertInertia(fn ($page) => $page
            ->has('orders.data', 1)
            ->where('orders.data.0.order_type', 'uber')
            ->where('orders.data.0.payment_method', 'cash'));
});
