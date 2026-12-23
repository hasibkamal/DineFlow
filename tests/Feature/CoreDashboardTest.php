<?php

use App\Models\User;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\Dashboard\Enums\DashboardPermission;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Enums\UserType;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

function coreDashboardUser(bool $withPermission = true): User
{
    $permission = Permission::firstOrCreate(['name' => DashboardPermission::CoreView->value]);
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);

    $role = Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value]);
    $user->assignRole($role);

    if ($withPermission) {
        $role->givePermissionTo($permission);
    }

    return $user;
}

function dashboardProduct(string $name, ProductStatus $status, bool $isArchived = false): Product
{
    return Product::query()->create([
        'name' => $name,
        'slug' => str($name)->slug()->toString(),
        'status' => $status,
        'is_archive' => $isArchived,
    ]);
}

test('guests are redirected to login', function () {
    $this->get(route('admin.dashboard.core'))->assertRedirect(route('login'));
});

test('core users without permission are forbidden', function () {
    $this->actingAs(coreDashboardUser(withPermission: false))
        ->get(route('admin.dashboard.core'))
        ->assertForbidden();
});

test('it exposes product data, excluding archived products', function () {
    dashboardProduct('Older Active', ProductStatus::Active);
    dashboardProduct('Archived Active', ProductStatus::Active, isArchived: true);
    $latest = dashboardProduct('Latest Hidden', ProductStatus::Hidden);

    $latest->update(['image' => 'uploads/products/primary.png']);

    $response = $this->actingAs(coreDashboardUser())->get(route('admin.dashboard.core'));

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('Dashboard/Admin/core/Index', false)
        ->where('dashboard.products.total', 2)
        ->where('dashboard.products.active', 1)
        ->where('dashboard.products.hidden', 1)
        ->where('dashboard.catalog', ['categories' => 0])
        ->has('dashboard.recent_products', 2)
        ->where('dashboard.recent_products.0.id', $latest->id)
        ->where('dashboard.recent_products.0.status', 'hidden')
        ->missing('dashboard.recent_products.0.price')
        ->missing('dashboard.recent_products.0.sku')
        ->where('dashboard.recent_products.0.image', fn (string $url) => str_ends_with($url, 'products/primary.png'))
    );

    expect(array_keys($response->inertiaProps('dashboard')))->toBe([
        'products',
        'catalog',
        'recent_products',
        'sales',
    ]);
});

test('only the core dashboard route and permission remain', function () {
    $dashboardRoutes = collect(Route::getRoutes()->getRoutes())
        ->map(fn ($route): string => $route->uri())
        ->filter(fn (string $uri): bool => str_contains($uri, 'dashboard'))
        ->values()
        ->all();

    expect($dashboardRoutes)->toBe(['admin/dashboard'])
        ->and(DashboardPermission::values())->toBe(['dashboard.core.view']);
});

test('staff users are sent to the staff screen after login, not the dashboard', function () {
    $user = User::factory()->staff()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('cms.tables.index'));
});

test('the dashboard counts only the remaining product statuses', function () {
    dashboardProduct('Active Product', ProductStatus::Active);
    dashboardProduct('Hidden Product', ProductStatus::Hidden);
    dashboardProduct('Second Hidden Product', ProductStatus::Hidden);

    $response = $this->actingAs(coreDashboardUser())->get(route('admin.dashboard.core'));

    $response->assertOk();

    expect($response->inertiaProps('dashboard.products'))->toBe([
        'total' => 3,
        'active' => 1,
        'hidden' => 2,
    ]);
});

test('the dashboard shows the picked period against the same number of days before', function () {
    Carbon::setTestNow('2026-12-18 20:00:00');

    $sale = fn (string $at, int $amount) => Order::factory()->status(OrderStatus::Completed)->create([
        'total_amount' => $amount, 'cash_amount' => $amount, 'order_date' => $at, 'paid_at' => $at,
    ]);
    $sale('2026-12-12 12:00:00', 1000);
    $sale('2026-12-18 12:00:00', 2000);
    $sale('2026-12-11 12:00:00', 4000);
    $sale('2026-12-05 12:00:00', 500);
    $sale('2026-12-04 12:00:00', 9000);

    $this->actingAs(coreDashboardUser())
        ->get(route('admin.dashboard.core', ['period' => '7']))
        ->assertInertia(fn ($page) => $page
            ->where('filters', ['period' => '7', 'from' => '2026-12-12', 'to' => '2026-12-18'])
            ->where('dashboard.sales.total', 3000)
            ->where('dashboard.sales.orders', 2)
            ->where('dashboard.sales.compare', ['total' => 4500, 'from' => '2026-12-05', 'days' => 7]));

    $this->actingAs(coreDashboardUser())
        ->get(route('admin.dashboard.core', ['period' => 'custom', 'from' => '2026-12-11', 'to' => '2026-12-11']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.from', '2026-12-11')
            ->where('dashboard.sales.total', 4000)
            ->where('dashboard.sales.compare', ['total' => 9000, 'from' => '2026-12-04', 'days' => 1]));

    Carbon::setTestNow();
});

test('a period that ends today is compared up to the same time of day', function () {
    Carbon::setTestNow('2026-12-18 15:00:00');

    Order::factory()->status(OrderStatus::Completed)->create([
        'total_amount' => 1200, 'order_date' => '2026-12-11 12:00:00', 'paid_at' => '2026-12-11 12:00:00',
    ]);
    Order::factory()->status(OrderStatus::Completed)->create([
        'total_amount' => 3000, 'order_date' => '2026-12-11 19:00:00', 'paid_at' => '2026-12-11 19:00:00',
    ]);

    $this->actingAs(coreDashboardUser())
        ->get(route('admin.dashboard.core'))
        ->assertInertia(fn ($page) => $page
            ->where('dashboard.sales.compare.total', 1200)
            ->where('dashboard.sales.hours', fn ($hours) => collect($hours)->firstWhere('hour', 19)['previous'] === 3000));

    Carbon::setTestNow();
});

test('orders by month count completed orders this year and last year', function () {
    Carbon::setTestNow('2026-12-18 20:00:00');

    Order::factory()->status(OrderStatus::Completed)->count(2)->create(['order_date' => '2026-03-10 12:00:00', 'paid_at' => '2026-03-10 12:00:00']);
    Order::factory()->status(OrderStatus::Completed)->create(['order_date' => '2025-07-01 12:00:00', 'paid_at' => '2025-07-01 12:00:00']);
    Order::factory()->status(OrderStatus::Canceled)->create(['order_date' => '2026-03-10 12:00:00']);

    $this->actingAs(coreDashboardUser())
        ->get(route('admin.dashboard.core'))
        ->assertInertia(fn ($page) => $page
            ->where('dashboard.sales.months.year', 2026)
            ->where('dashboard.sales.months.current', [0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0])
            ->where('dashboard.sales.months.previous', [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]));

    Carbon::setTestNow();
});
