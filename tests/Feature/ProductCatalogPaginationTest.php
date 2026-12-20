<?php

use App\Models\User;
use App\Modules\Product\Models\ProductCategory;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    collect([
        'product.department.view', 'product.department.view-all',
        'product.category.view', 'product.category.view-all',
    ])->each(fn ($name) => Permission::firstOrCreate(['name' => $name]));
});

function createUserWithProductCatalogViewPermissions(): User
{
    $user = User::factory()->create();

    $role = Role::firstOrCreate(['name' => 'Product Catalog Viewer Test Role']);
    $role->givePermissionTo([
        'product.department.view', 'product.department.view-all',
        'product.category.view', 'product.category.view-all',
    ]);
    $user->assignRole($role);

    return $user;
}

test('product categories index returns server-side pagination meta', function () {
    $this->actingAs(createUserWithProductCatalogViewPermissions());

    ProductCategory::factory()->count(3)->create();

    $response = $this->get(route('admin.product-categories.index'));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) {
        $categories = $page->toArray()['props']['categories'];

        expect($categories)->toHaveKeys(['data', 'current_page', 'last_page', 'per_page', 'total', 'from', 'to']);
        expect($categories['data'])->toHaveCount(3);
        expect($categories['total'])->toBe(3);
    });
});
