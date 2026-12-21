<?php

use App\Models\User;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\CMS\Enums\CmsPermission;
use App\Modules\CMS\Enums\TableStatus;
use App\Modules\CMS\Models\Table;
use App\Modules\Dashboard\Enums\DashboardPermission;
use App\Modules\Order\Enums\OrderPermission;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Enums\UserType;
use Illuminate\Support\Carbon;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();
    Carbon::setTestNow(Carbon::parse('2026-12-18 20:00:00'));
});

afterEach(function () {
    Carbon::setTestNow();
});

/**
 * A core admin holding the given permissions.
 *
 * @param  list<string>  $permissions
 */
function shellAdmin(array $permissions): User
{
    collect($permissions)->each(fn (string $name) => Permission::firstOrCreate(['name' => $name]));

    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);

    $role = Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value]);
    $role->syncPermissions($permissions);
    $user->assignRole($role);

    return $user;
}

function shellActiveTable(string $number): Table
{
    return Table::query()->create(['number' => $number, 'status' => TableStatus::Active]);
}

/**
 * The pending count matches the pending list: every open order, cancel requests included.
 */
test('admin pages share the open order and cancel request counts for order viewers', function () {
    Order::factory()->count(2)->status(OrderStatus::Pending)->create();
    Order::factory()->status(OrderStatus::CancelRequest)->create();
    Order::factory()->status(OrderStatus::Completed)->create();
    Order::factory()->status(OrderStatus::Pending)->create(['is_archive' => true]);

    $this->actingAs(shellAdmin([DashboardPermission::CoreView->value, OrderPermission::OrderView->value]))
        ->get(route('admin.dashboard.core'))
        ->assertInertia(fn ($page) => $page
            ->where('adminCounts.pending', 3)
            ->where('adminCounts.cancelRequests', 1));
});

test('admin counts are not shared without the order view permission', function () {
    Order::factory()->status(OrderStatus::Pending)->create();

    $this->actingAs(shellAdmin([DashboardPermission::CoreView->value]))
        ->get(route('admin.dashboard.core'))
        ->assertInertia(fn ($page) => $page->where('adminCounts', null));
});

test('the dashboard reports today\'s sales, floor activity and best sellers', function () {
    $momo = Product::factory()->create(['name' => 'Chicken Momo', 'price' => 900]);
    $lassi = Product::factory()->create(['name' => 'Mango Lassi', 'price' => 500]);
    shellActiveTable('1');
    shellActiveTable('2');

    $open = Order::factory()->status(OrderStatus::Pending)->create([
        'table_number' => '1', 'total_amount' => 2300, 'created_at' => now()->subMinutes(30),
    ]);
    OrderItem::factory()->create(['order_id' => $open->id, 'product_id' => $momo->id, 'price' => '900', 'quantity' => '2']);
    OrderItem::factory()->create(['order_id' => $open->id, 'product_id' => $lassi->id, 'price' => '500', 'quantity' => '1']);

    $paid = Order::factory()->paid()->status(OrderStatus::Completed)->create([
        'table_number' => '2', 'total_amount' => 1000, 'paid_amount' => 1000, 'cash_amount' => 1000, 'created_at' => now()->subHours(2),
    ]);
    OrderItem::factory()->create(['order_id' => $paid->id, 'product_id' => $lassi->id, 'price' => '500', 'quantity' => '2']);

    Order::factory()->status(OrderStatus::Canceled)->create(['total_amount' => 9999, 'created_at' => now()->subHour()]);
    Order::factory()->status(OrderStatus::Completed)->create(['total_amount' => 1650, 'created_at' => now()->subWeek()]);
    Order::factory()->status(OrderStatus::CancelRequest)->create(['table_number' => 'Take Out', 'total_amount' => 0, 'created_at' => now()->subMinutes(5)]);

    $this->actingAs(shellAdmin([DashboardPermission::CoreView->value]))
        ->get(route('admin.dashboard.core'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('dashboard.sales.total', 3300)
            ->where('dashboard.sales.last_week', 1650)
            ->where('dashboard.sales.orders', 3)
            ->where('dashboard.sales.average', 1100)
            ->where('dashboard.sales.payments.cash', 1000)
            ->where('dashboard.sales.now.pending', 2)
            ->where('dashboard.sales.now.cancel_requests', 1)
            ->where('dashboard.sales.now.unpaid', 2300)
            ->where('dashboard.sales.now.completed', 1)
            ->where('dashboard.sales.now.canceled', 1)
            ->where('dashboard.sales.tables.0.number', '1')
            ->whereNot('dashboard.sales.tables.0.since', null)
            ->where('dashboard.sales.tables.1.since', null)
            ->where('dashboard.sales.best.0.name', 'Chicken Momo')
            ->where('dashboard.sales.best.0.amount', 1800)
            ->where('dashboard.sales.best.1.name', 'Mango Lassi')
            ->where('dashboard.sales.best.1.quantity', 3)
            ->where('dashboard.sales.best.1.amount', 1500)
            ->has('dashboard.sales.days', 10)
            ->where('dashboard.sales.days.9.date', '2026-12-18')
            ->where('dashboard.sales.days.9.total', 3300)
            ->where('dashboard.sales.days.2.total', 1650)
            ->where('dashboard.sales.hours', fn ($hours) => collect($hours)->firstWhere('hour', 18)['today'] == 1000
                && collect($hours)->firstWhere('hour', 19)['today'] == 2300
                && collect($hours)->firstWhere('hour', 20)['last_week'] == 1650));
});

test('the tables admin shows each occupied table\'s running total', function () {
    shellActiveTable('1');
    shellActiveTable('2');
    Order::factory()->status(OrderStatus::Pending)->create(['table_number' => '1', 'total_amount' => 1200]);
    Order::factory()->status(OrderStatus::Prepare)->create(['table_number' => '1', 'total_amount' => 300]);
    Order::factory()->status(OrderStatus::Completed)->create(['table_number' => '2', 'total_amount' => 800]);

    $this->actingAs(shellAdmin([CmsPermission::TableView->value]))
        ->get(route('admin.cms.tables.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('occupancy.1.amount', 1500)
            ->has('occupancy.1.since')
            ->missing('occupancy.2')
            ->where('tables.per_page', 100));
});
