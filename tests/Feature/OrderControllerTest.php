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
    $user = User::factory()->core()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $role = Role::firstOrCreate(['name' => 'Order Manager Test Role']);
    $role->givePermissionTo(OrderPermission::values());
    $user->assignRole($role);

    return $user;
}

function orderViewer(): User
{
    $user = User::factory()->core()->create();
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
    $user = User::factory()->core()->create();
    $user->profile->update(['status' => UserStatus::Active]);

    $this->actingAs($user)->get(route('admin.orders.index'))->assertForbidden();
});

test('managers can list orders newest first, excluding archived ones, with status counts', function () {
    $older = Order::factory()->create();
    $newer = Order::factory()->status(OrderStatus::Completed)->create();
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
