<?php

use App\Models\User;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use App\Modules\Report\Enums\ReportPermission;
use App\Modules\User\Enums\UserStatus;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(ReportPermission::values())->each(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
});

/**
 * @param  list<string>  $permissions
 */
function reportUser(array $permissions = [ReportPermission::ReportView->value], bool $admin = true): User
{
    $user = $admin ? User::factory()->admin()->create() : User::factory()->staff()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $role = Role::firstOrCreate(['name' => 'Report Test Role '.implode(',', $permissions)]);
    $role->syncPermissions($permissions);
    $user->assignRole($role);

    return $user;
}

/**
 * A completed order sold on the given day with the given lines.
 *
 * @param  list<array{0: Product, 1: int|string, 2: int}>  $lines  product, price, quantity
 * @param  array<string, mixed>  $attributes
 */
function soldOrder(string $day, array $lines, array $attributes = []): Order
{
    $order = Order::factory()->status(OrderStatus::Completed)->create([
        'order_date' => $day.' 12:00:00',
        'paid_at' => $day.' 12:30:00',
        'total_amount' => collect($lines)->sum(fn (array $line) => (int) $line[1] * $line[2]),
        ...$attributes,
    ]);

    foreach ($lines as [$product, $price, $quantity]) {
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'price' => (string) $price,
            'quantity' => (string) $quantity,
        ]);
    }

    return $order;
}

test('item wise sales add up each item per price and day', function () {
    $category = ProductCategory::factory()->create(['name' => 'Curry']);
    $curry = Product::factory()->create(['name' => 'Chicken Curry', 'category_id' => $category->id]);
    $naan = Product::factory()->create(['name' => 'Naan', 'category_id' => $category->id]);

    soldOrder('2026-12-20', [[$curry, 1500, 2], [$naan, 400, 1]]);
    soldOrder('2026-12-20', [[$curry, '1500.00', 1]]);
    soldOrder('2026-12-21', [[$curry, 1500, 1], [$curry, 1200, 1]]);

    $this->actingAs(reportUser())
        ->get(route('admin.reports.item-sales', ['period' => 'custom', 'from' => '2026-12-20', 'to' => '2026-12-21']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Report/Admin/item-sales/Index', false)
            ->where('filters.from', '2026-12-20')
            ->where('filters.to', '2026-12-21')
            ->has('rows', 4)
            ->has('categories')
            ->has('products'));

    $rows = collect($this->get(route('admin.reports.item-sales', ['period' => 'custom', 'from' => '2026-12-20', 'to' => '2026-12-21']))
        ->viewData('page')['props']['rows']);

    expect($rows->firstWhere(fn (array $row) => $row['name'] === 'Chicken Curry' && $row['day'] === '2026-12-20'))
        ->toMatchArray(['price' => 1500, 'quantity' => 3, 'total' => 4500, 'category' => 'Curry'])
        ->and($rows->where('day', '2026-12-21')->sum('total'))->toBe(2700);
});

test('the item summary adds up the period per item and price, and filters by category and item', function () {
    $drinks = ProductCategory::factory()->create();
    $food = ProductCategory::factory()->create();
    $lassi = Product::factory()->create(['name' => 'Lassi', 'category_id' => $drinks->id]);
    $rice = Product::factory()->create(['name' => 'Rice', 'category_id' => $food->id]);

    soldOrder('2026-12-20', [[$lassi, 500, 2], [$rice, 300, 1]]);
    soldOrder('2026-12-21', [[$lassi, 500, 1]]);

    $range = ['period' => 'custom', 'from' => '2026-12-20', 'to' => '2026-12-21'];
    $user = reportUser();

    $this->actingAs($user)
        ->get(route('admin.reports.item-summary', $range))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Report/Admin/item-summary/Index', false)
            ->has('rows', 2)
            ->where('rows', fn ($rows) => collect($rows)->firstWhere('name', 'Lassi')['quantity'] === 3
                && ! array_key_exists('day', collect($rows)->first())));

    $this->actingAs($user)
        ->get(route('admin.reports.item-summary', [...$range, 'category' => $food->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('rows', 1)
            ->where('rows.0.name', 'Rice')
            ->where('filters.category', $food->id));

    $this->actingAs($user)
        ->get(route('admin.reports.item-summary', [...$range, 'product' => $lassi->id]))
        ->assertInertia(fn (Assert $page) => $page->has('rows', 1)->where('rows.0.total', 1500));
});

test('item reports leave out orders that are not completed, archived, deleted or outside the period', function () {
    $product = Product::factory()->create();

    soldOrder('2026-12-20', [[$product, 1000, 1]]);
    soldOrder('2026-12-20', [[$product, 1000, 5]], ['order_status' => OrderStatus::Pending]);
    soldOrder('2026-12-20', [[$product, 1000, 5]], ['is_archive' => true]);
    soldOrder('2026-12-20', [[$product, 1000, 5]])->delete();
    soldOrder('2026-12-19', [[$product, 1000, 5]]);
    soldOrder('2026-12-20', [[$product, 1000, 5]])->items()->delete();

    $this->actingAs(reportUser())
        ->get(route('admin.reports.item-summary', ['period' => 'custom', 'from' => '2026-12-20', 'to' => '2026-12-20']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('rows', 1)
            ->where('rows.0.quantity', 1)
            ->where('rows.0.total', 1000));
});

test('daily sales split each day into restaurant and Uber and per payment method', function () {
    $product = Product::factory()->create();

    soldOrder('2026-12-20', [[$product, 1000, 2]], ['cash_amount' => 1500, 'card_amount' => 500]);
    soldOrder('2026-12-20', [], ['order_type' => 'uber', 'table_number' => null, 'total_amount' => 3000, 'paypay_amount' => 3000]);
    soldOrder('2026-12-21', [[$product, 800, 1]], ['cash_amount' => 800]);
    soldOrder('2026-12-21', [[$product, 800, 1]], ['order_status' => OrderStatus::Canceled, 'cash_amount' => 800]);

    $this->actingAs(reportUser())
        ->get(route('admin.reports.daily-sales', ['period' => 'custom', 'from' => '2026-12-20', 'to' => '2026-12-21']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Report/Admin/daily-sales/Index', false)
            ->has('rows', 2)
            ->where('rows.0', [
                'day' => '2026-12-21', 'orders' => 1, 'restaurant' => 800, 'uber' => 0,
                'cash' => 800, 'card' => 0, 'paypay' => 0, 'total' => 800,
            ])
            ->where('rows.1', [
                'day' => '2026-12-20', 'orders' => 2, 'restaurant' => 2000, 'uber' => 3000,
                'cash' => 1500, 'card' => 500, 'paypay' => 3000, 'total' => 5000,
            ]));
});

test('reports show today unless another period is picked', function () {
    $this->actingAs(reportUser())
        ->get(route('admin.reports.daily-sales'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.period', 'today')
            ->where('filters.from', now()->toDateString())
            ->where('filters.to', now()->toDateString()));
});

test('reports need an admin with the report permission', function (string $route) {
    $this->actingAs(reportUser([]))->get(route($route))->assertForbidden();
    $this->actingAs(reportUser(admin: false))->get(route($route))->assertForbidden();
    $this->actingAs(reportUser())->get(route($route))->assertOk();
})->with(['admin.reports.item-sales', 'admin.reports.item-summary', 'admin.reports.daily-sales']);

test('guests are sent to the login page', function () {
    $this->get(route('admin.reports.daily-sales'))->assertRedirect(route('login'));
});
