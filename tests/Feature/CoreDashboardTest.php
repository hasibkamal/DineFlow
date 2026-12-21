<?php

use App\Models\User;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\Dashboard\Enums\DashboardPermission;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Enums\UserType;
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

    expect($dashboardRoutes)->toBe(['admin/dashboard/core'])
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
