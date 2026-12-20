<?php

use App\Models\User;
use App\Modules\Product\Enums\ProductCategoryStatus;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(['product.category.view', 'product.category.view-all', 'product.category.create', 'product.category.edit', 'product.category.delete'])
        ->each(fn ($name) => Permission::firstOrCreate(['name' => $name]));
});

function createUserWithProductCategoryPermissions(): User
{
    $user = User::factory()->create();

    $role = Role::firstOrCreate(['name' => 'Product Category Manager Test Role']);
    $role->givePermissionTo(['product.category.view', 'product.category.view-all', 'product.category.create', 'product.category.edit', 'product.category.delete']);
    $user->assignRole($role);

    return $user;
}

test('users without permission cannot access product categories', function () {
    $this->actingAs(User::factory()->create());
    $this->get(route('admin.product-categories.index'))->assertForbidden();
});

test('adding a category saves its names, makes it active and puts it last on the menu', function () {
    ProductCategory::factory()->create(['sort_order' => 4]);
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->post(route('admin.product-categories.store'), [
        'name' => ' Curry ',
        'name_ja' => 'カレー',
    ])->assertRedirect(route('admin.product-categories.index'));

    expect(ProductCategory::where('name', 'Curry')->sole())
        ->name_ja->toBe('カレー')
        ->slug->toBe('curry')
        ->status->toBe(ProductCategoryStatus::Active)
        ->sort_order->toBe(5);
});

test('an empty Japanese name is stored as null', function () {
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->post(route('admin.product-categories.store'), ['name' => 'Drinks', 'name_ja' => ''])
        ->assertSessionHasNoErrors();

    expect(ProductCategory::where('name', 'Drinks')->sole()->name_ja)->toBeNull();
});

test('a category needs a name', function () {
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->post(route('admin.product-categories.store'), ['name' => '', 'name_ja' => 'カレー'])
        ->assertSessionHasErrors('name');

    expect(ProductCategory::count())->toBe(0);
});

test('editing a category changes its names and keeps its place and visibility', function () {
    $category = ProductCategory::factory()->create([
        'name' => 'Old Name',
        'sort_order' => 7,
        'status' => ProductCategoryStatus::Inactive,
    ]);
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->put(route('admin.product-categories.update', $category), [
        'name' => 'New Name',
        'name_ja' => '新しい名前',
    ])->assertRedirect(route('admin.product-categories.index'));

    expect($category->refresh())
        ->name->toBe('New Name')
        ->name_ja->toBe('新しい名前')
        ->slug->toBe('new-name')
        ->sort_order->toBe(7)
        ->status->toBe(ProductCategoryStatus::Inactive);
});

test('editing a category without changing the name keeps its slug', function () {
    $category = ProductCategory::factory()->create(['name' => 'Stable Name']);
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->put(route('admin.product-categories.update', $category), ['name' => 'Stable Name'])
        ->assertRedirect(route('admin.product-categories.index'));

    expect($category->refresh()->slug)->toBe('stable-name');
});

test('the removed category fields are ignored', function () {
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->post(route('admin.product-categories.store'), [
        'name' => 'Snacks',
        'description' => 'Crunchy',
        'is_featured' => true,
        'seo_meta_title' => 'Snacks',
        'status' => 'inactive',
        'sort_order' => 99,
    ])->assertSessionHasNoErrors();

    expect(ProductCategory::where('name', 'Snacks')->sole())
        ->status->toBe(ProductCategoryStatus::Active)
        ->sort_order->toBe(1);
});

test('product categories only keep the design columns', function () {
    expect(Schema::hasColumns('product_categories', ['name', 'name_ja', 'slug', 'art', 'image', 'sort_order', 'status']))->toBeTrue();

    foreach (['description', 'is_featured', 'seo_meta_title', 'seo_meta_keywords', 'seo_meta_description', 'seo_canonical_url', 'seo_og_title', 'seo_og_description', 'seo_og_image'] as $column) {
        expect(Schema::hasColumn('product_categories', $column))->toBeFalse("product_categories.{$column} should be dropped");
    }
});

test('the create page and the edit page with its category render', function () {
    $category = ProductCategory::factory()->create(['name_ja' => 'カレー']);
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->get(route('admin.product-categories.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Product/Admin/categories/Create', false));

    $this->get(route('admin.product-categories.edit', $category))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Product/Admin/categories/Edit', false)
            ->where('category.name', $category->name)
            ->where('category.name_ja', 'カレー')
            ->where('category.image_url', null)
            ->missing('category.description')
            ->missing('category.seo_og_image')
        );
});

test('product categories list can be filtered by status', function () {
    $this->actingAs(createUserWithProductCategoryPermissions());

    $active = ProductCategory::factory()->create(['status' => ProductCategoryStatus::Active->value]);
    $inactive = ProductCategory::factory()->create(['status' => ProductCategoryStatus::Inactive->value]);

    $this->get(route('admin.product-categories.index', ['active' => '1']))
        ->assertInertia(fn ($page) => $page
            ->has('categories.data', 1)
            ->where('categories.data.0.id', $active->id)
        );

    $this->get(route('admin.product-categories.index', ['active' => '0']))
        ->assertInertia(fn ($page) => $page
            ->has('categories.data', 1)
            ->where('categories.data.0.id', $inactive->id)
        );
});

test('product categories list can be sorted by sort order and exposes it', function () {
    $this->actingAs(createUserWithProductCategoryPermissions());

    $second = ProductCategory::factory()->create(['sort_order' => 20]);
    $first = ProductCategory::factory()->create(['sort_order' => 10]);

    $this->get(route('admin.product-categories.index', ['sort_by' => 'sort_order', 'sort_direction' => 'asc']))
        ->assertInertia(fn ($page) => $page
            ->where('categories.data.0.id', $first->id)
            ->where('categories.data.0.sort_order', 10)
            ->where('categories.data.1.id', $second->id)
        );
});

test('product categories list is sorted by sort order ascending by default', function () {
    $this->actingAs(createUserWithProductCategoryPermissions());

    $third = ProductCategory::factory()->create(['sort_order' => 30]);
    $first = ProductCategory::factory()->create(['sort_order' => 1]);
    $second = ProductCategory::factory()->create(['sort_order' => 15]);

    $this->get(route('admin.product-categories.index'))
        ->assertInertia(fn ($page) => $page
            ->where('categories.data.0.id', $first->id)
            ->where('categories.data.1.id', $second->id)
            ->where('categories.data.2.id', $third->id)
            ->where('filters.sort_by', 'sort_order')
            ->where('filters.sort_direction', 'asc')
        );
});

test('adding a category stores its photo with the upload helper', function () {
    Storage::fake('public');
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->post(route('admin.product-categories.store'), [
        'name' => 'Momo',
        'image' => UploadedFile::fake()->image('anything.png'),
    ])->assertSessionHasNoErrors();

    $category = ProductCategory::where('name', 'Momo')->sole();

    expect($category->image)->toBe('uploads/product_categories/momo.png');
    Storage::disk('public')->assertExists($category->image);

    $this->get(route('admin.product-categories.edit', $category))
        ->assertInertia(fn ($page) => $page->where('category.image_url', Storage::url('uploads/product_categories/momo.png')));
});

test('editing a category replaces its photo only when a new one is sent', function () {
    Storage::fake('public');
    $oldPath = UploadedFile::fake()->image('old.png')->store('uploads/product_categories', 'public');
    $category = ProductCategory::factory()->create(['name' => 'Curry', 'image' => $oldPath]);
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->post(route('admin.product-categories.update', $category), ['_method' => 'put', 'name' => 'Curry'])
        ->assertSessionHasNoErrors();

    expect($category->refresh()->image)->toBe($oldPath);

    $this->post(route('admin.product-categories.update', $category), [
        '_method' => 'put',
        'name' => 'Curry',
        'image' => UploadedFile::fake()->image('new.jpg'),
    ])->assertSessionHasNoErrors();

    expect($category->refresh()->image)->toBe('uploads/product_categories/curry.jpg');
    Storage::disk('public')->assertExists('uploads/product_categories/curry.jpg');
    Storage::disk('public')->assertMissing($oldPath);
});

test('adding a category rejects a file that is not an image', function () {
    $this->actingAs(createUserWithProductCategoryPermissions());

    $this->post(route('admin.product-categories.store'), [
        'name' => 'Momo',
        'image' => UploadedFile::fake()->create('menu.pdf', 10, 'application/pdf'),
    ])->assertSessionHasErrors('image');
});
