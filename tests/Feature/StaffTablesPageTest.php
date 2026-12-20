<?php

use App\Models\User;
use App\Modules\CMS\Models\Table;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use App\Modules\User\Enums\UserStatus;
use Inertia\Testing\AssertableInertia;

beforeEach(function () {
    $this->withoutVite();
});

function activeStaff(): User
{
    $user = User::factory()->core()->create();
    $user->profile->update(['status' => UserStatus::Active]);

    return $user;
}

/**
 * @return array<string, mixed>
 */
function tablesPageProps(User $user, array $query = []): array
{
    $props = [];

    test()->actingAs($user)
        ->get(route('cms.tables.index', $query))
        ->assertOk()
        ->assertInertia(function (AssertableInertia $page) use (&$props) {
            $page->component('CMS/Frontend/tables/Index', false);
            $props = $page->toArray()['props'];
        });

    return $props;
}

test('the home page opens the tables board', function () {
    $this->get(route('cms.index'))->assertRedirect('/tables');
});

test('guests are sent to the login page', function () {
    $this->get(route('cms.tables.index'))->assertRedirect(route('login'));
});

test('customers cannot open the staff ordering screen', function () {
    $customer = User::factory()->customer()->create();
    $customer->profile->update(['status' => UserStatus::Active]);

    $this->actingAs($customer)->get(route('cms.tables.index'))->assertForbidden();
});

test('staff see the active tables in number order', function () {
    Table::factory()->active()->create(['number' => '1A']);
    Table::factory()->active()->create(['number' => '12']);
    Table::factory()->active()->create(['number' => '3']);
    Table::factory()->inactive()->create(['number' => '7']);
    Table::factory()->active()->create(['number' => '9', 'is_archive' => true]);

    expect(tablesPageProps(activeStaff())['tables'])->toBe([['id' => '3'], ['id' => '12'], ['id' => '1A']]);
});

test('staff see active categories in sort order', function () {
    ProductCategory::factory()->create(['name' => 'Drinks', 'sort_order' => 20]);
    ProductCategory::factory()->create(['name' => 'Curry', 'sort_order' => 1]);
    ProductCategory::factory()->create(['name' => 'Hidden', 'status' => 'inactive']);

    expect(collect(tablesPageProps(activeStaff())['categories'])->pluck('name')->all())
        ->toBe(['Curry', 'Drinks']);
});

test('the menu lists published products of active categories with their price', function () {
    $category = ProductCategory::factory()->create();
    $hidden = ProductCategory::factory()->create(['status' => 'inactive']);

    $naan = Product::factory()->create([
        'category_id' => $category->id,
        'name' => 'Cheese Naan',
        'name_ja' => 'チーズナン',
        'art' => 'naan:cheese',
        'status' => ProductStatus::Active,
        'price' => 450,
    ]);
    Product::factory()->create(['category_id' => $category->id, 'status' => ProductStatus::Hidden]);
    Product::factory()->create(['category_id' => $hidden->id, 'status' => ProductStatus::Active]);

    $items = tablesPageProps(activeStaff())['items'];

    expect($items)->toHaveCount(1)
        ->and($items[0])->toEqual([
            'id' => $naan->id,
            'name' => 'Cheese Naan',
            'name_ja' => 'チーズナン',
            'category_id' => $category->id,
            'price' => 450.0,
            'image' => null,
            'art' => 'naan:cheese',
        ]);
});

test('rounds of running orders are sent with their lines', function () {
    $staff = activeStaff();
    $product = Product::factory()->create(['name' => 'Butter Chicken', 'name_ja' => 'バターチキン', 'price' => 1200]);
    $order = Order::factory()->create(['table_number' => '4', 'order_status' => OrderStatus::Prepare]);
    $round = OrderRound::factory()->create(['order_id' => $order->id, 'user_id' => $staff->id, 'table_number' => '4']);
    $item = OrderItem::factory()->create([
        'order_id' => $order->id,
        'round_id' => $round->id,
        'product_id' => $product->id,
        'price' => '1200.00',
        'quantity' => '2',
    ]);

    $rounds = tablesPageProps($staff)['rounds'];

    expect($rounds)->toHaveCount(1)
        ->and($rounds[0])->toMatchArray([
            'id' => $round->id,
            'order_id' => $order->id,
            'order_no' => $order->tracking_number,
            'open' => true,
            'table' => '4',
            'staff' => $staff->name,
        ])
        ->and($rounds[0]['lines'])->toEqual([[
            'id' => $item->id,
            'product_id' => $product->id,
            'name' => 'Butter Chicken',
            'name_ja' => 'バターチキン',
            'price' => 1200.0,
            'qty' => 2,
        ]]);
});

test('only rounds of running orders are on the tables board', function () {
    $running = Order::factory()->create(['order_status' => OrderStatus::Pending]);
    $runningRound = OrderRound::factory()->create(['order_id' => $running->id]);

    $finished = Order::factory()->create(['order_status' => OrderStatus::Completed]);
    OrderRound::factory()->create(['order_id' => $finished->id]);

    expect(collect(tablesPageProps(activeStaff())['rounds'])->pluck('id')->all())
        ->toBe([$runningRound->id]);
});

test('the table in the query opens its order screen', function () {
    $staff = activeStaff();

    expect(tablesPageProps($staff)['current'])->toBeNull()
        ->and(tablesPageProps($staff, ['table' => '1A'])['current'])->toBe('1A')
        ->and(tablesPageProps($staff, ['table' => 'Take Out'])['current'])->toBe('Take Out');
});
