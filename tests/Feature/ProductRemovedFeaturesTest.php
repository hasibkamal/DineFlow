<?php

use App\Models\User;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\Product\Enums\ProductPermission;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Imports\ProductImagesImport;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Enums\UserType;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

test('draft product, brand and department tables and columns do not exist', function () {
    expect(Schema::hasTable('draft_products'))->toBeFalse()
        ->and(Schema::hasTable('product_brands'))->toBeFalse()
        ->and(Schema::hasTable('product_departments'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'department_id'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'brand_id'))->toBeFalse()
        ->and(Schema::hasColumn('product_categories', 'department_id'))->toBeFalse();
});

test('no draft product, brand or department routes or permissions remain', function () {
    $isRemoved = fn (string $value): bool => preg_match('/draft-product|product-brand|product-department|product\.(draft|brand|department)\./', $value) === 1;

    $uris = collect(Route::getRoutes()->getRoutes())->map(fn ($route): string => $route->uri());

    expect($uris->filter($isRemoved)->all())->toBe([])
        ->and(collect(ProductPermission::values())->filter($isRemoved)->all())->toBe([]);
});

test('the public category lookup lists active categories without a department', function () {
    $category = ProductCategory::factory()->create(['created_by' => null, 'updated_by' => null]);
    ProductCategory::factory()->create(['status' => 'inactive', 'created_by' => null, 'updated_by' => null]);

    $response = $this->getJson(route('api.product-categories.index'))->assertOk()->assertJsonCount(1);

    expect($response->json('0.id'))->toBe($category->id)
        ->and($response->json('0'))->not->toHaveKeys(['department_id', 'department']);
});

test('the admin category list no longer exposes departments or sub-category counts', function () {
    $this->withoutVite();

    $permissions = collect(['product.category.view', 'product.category.view-all'])
        ->map(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $user->assignRole(Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value])->givePermissionTo($permissions));

    $category = ProductCategory::factory()->create(['created_by' => null, 'updated_by' => null]);

    $this->actingAs($user)
        ->get(route('admin.product-categories.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->missing('departments')
            ->where('categories.data.0.id', $category->id)
            ->missing('categories.data.0.department_id')
            ->missing('categories.data.0.sub_categories_count')
        );
});

test('the storefront product list no longer offers department or brand filters', function () {
    $this->withoutVite();

    $this->get(route('products.index', ['department' => 'any', 'brand' => 'any']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->missing('departments')
            ->missing('featuredDepartments')
            ->missing('brands')
            ->missing('filters.department')
            ->missing('filters.brand')
            ->has('categories')
        );
});

test('sub-category and variant tables and the currency columns do not exist', function () {
    expect(Schema::hasTable('product_sub_categories'))->toBeFalse()
        ->and(Schema::hasTable('product_variants'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'sub_category_id'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'currency'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'has_variants'))->toBeFalse();
});

test('no sub-category or variant routes or permissions remain', function () {
    $isRemoved = fn (string $value): bool => preg_match('/sub-categor|subcategor|variant/i', $value) === 1;

    $routes = collect(Route::getRoutes()->getRoutes())
        ->flatMap(fn ($route): array => [$route->uri(), (string) $route->getName()]);

    expect($routes->filter($isRemoved)->values()->all())->toBe([])
        ->and(collect(ProductPermission::values())->filter($isRemoved)->all())->toBe([]);
});

test('the storefront product list ignores a sub-category filter and offers no sub-categories', function () {
    $this->withoutVite();

    $product = Product::factory()->create(['status' => ProductStatus::Active]);

    $this->get(route('products.index', ['sub_category' => 'any']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->missing('subCategories')
            ->missing('filters.sub_category')
            ->where('products.data.0.id', $product->id)
            ->missing('products.data.0.currency')
            ->missing('products.data.0.sub_category')
        );
});

test('a product can be stored without a sub-category or currency', function () {
    $this->withoutVite();

    $permissions = collect(['product.create', 'product.view', 'product.view-all'])
        ->map(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $user->assignRole(Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value])->givePermissionTo($permissions));

    $category = ProductCategory::factory()->create(['created_by' => null, 'updated_by' => null]);

    $this->actingAs($user)
        ->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => 'Plain Product',
            'status' => 'active',
            'price' => '800',
            'sub_category_id' => 999,
            'currency' => 'USD',
        ])
        ->assertSessionHasNoErrors();

    $product = Product::where('name', 'Plain Product')->firstOrFail();

    expect($product->category_id)->toBe($category->id)
        ->and($product->getAttributes())->not->toHaveKeys(['sub_category_id', 'currency', 'has_variants']);
});

test('products only keep the simplified columns and a menu price, without any attributes', function () {
    $removed = [
        'model_number', 'part_number', 'country_of_origin', 'country_of_assembly', 'made_in_country',
        'lead_time', 'barcode', 'label', 'sku', 'document_name', 'document_path', 'video_name',
        'video_link', 'attributes', 'price_type', 'min_price', 'max_price', 'fixed_price', 'weight', 'weight_unit',
        'length', 'width', 'height', 'dimension_unit', 'unit', 'is_verified', 'approved_at', 'approved_by',
    ];

    expect(collect($removed)->filter(fn (string $column): bool => Schema::hasColumn('products', $column))->all())->toBe([])
        ->and(Schema::hasColumns('products', ['category_id', 'name', 'name_ja', 'slug', 'image', 'art', 'price', 'sort_order']))->toBeTrue();
});

test('storing a product ignores the removed fields and keeps its price', function () {
    $this->withoutVite();

    $permissions = collect(['product.create', 'product.view', 'product.view-all'])
        ->map(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $user->assignRole(Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value])->givePermissionTo($permissions));

    $category = ProductCategory::factory()->create(['created_by' => null, 'updated_by' => null]);

    $this->actingAs($user)
        ->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => 'Simple Product',
            'status' => 'active',
            'price' => '1250',
            'sku' => 'SKU-1',
            'price_type' => 'range',
            'is_verified' => true,
            'weight' => 10,
        ])
        ->assertSessionHasNoErrors();

    $product = Product::where('name', 'Simple Product')->firstOrFail();

    expect($product->getAttributes())->not->toHaveKeys(['sku', 'price_type', 'is_verified', 'weight'])
        ->and($product->price)->toBe(1250);
});

test('the admin product form no longer receives price type, unit or country options', function () {
    $this->withoutVite();

    $permissions = collect(['product.create', 'product.view', 'product.view-all'])
        ->map(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $user->assignRole(Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value])->givePermissionTo($permissions));

    $this->actingAs($user)
        ->get(route('admin.products.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('categories')
            ->has('statuses')
            ->missing('priceTypes')
            ->missing('weightUnits')
            ->missing('dimensionUnits')
            ->missing('units')
            ->missing('countries')
        );
});

test('the storefront product list does not filter or sort by price', function () {
    $this->withoutVite();

    $first = Product::factory()->create(['status' => ProductStatus::Active, 'sort_order' => 1]);
    $second = Product::factory()->create(['status' => ProductStatus::Active, 'sort_order' => 2]);

    $this->get(route('products.index', ['min_price' => 999999, 'max_price' => 1000000, 'sort_by' => 'price', 'sort_direction' => 'desc']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->missing('priceBounds')
            ->missing('filters.min_price')
            ->missing('filters.max_price')
            ->where('filters.sort_by', 'sort_order')
            ->has('products.data', 2)
            ->where('filters.sort_direction', 'desc')
            ->where('products.data.0.id', $second->id)
            ->where('products.data.1.id', $first->id));
});

test('the admin product list ignores a stale price sort', function () {
    $this->withoutVite();

    $permissions = collect(['product.view', 'product.view-all'])
        ->map(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $user->assignRole(Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value])->givePermissionTo($permissions));
    Product::factory()->count(2)->create();

    $this->actingAs($user)
        ->get(route('admin.products.index', ['sort_by' => 'price', 'sort_direction' => 'asc']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('products.data', 2));
});

test('the shared footer products no longer carry a price', function () {
    cache()->forget('configuration');
    Product::factory()->create(['status' => ProductStatus::Active]);

    expect(configuration()['products'])->toHaveCount(1)
        ->and(configuration()['products'][0])->not->toHaveKey('price');
});

test('products ignore submitted attributes and the removed descriptive fields', function () {
    $this->withoutVite();

    $permissions = collect(['product.create', 'product.view', 'product.view-all'])
        ->map(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
    $user = User::factory()->admin()->create();
    $user->profile->update(['status' => UserStatus::Active]);
    $user->assignRole(Role::firstOrCreate(['name' => RolesEnum::Manager->value, 'type' => UserType::Admin->value])->givePermissionTo($permissions));
    $category = ProductCategory::factory()->create(['created_by' => null, 'updated_by' => null]);

    $this->actingAs($user)
        ->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => 'Attribute Attempt',
            'status' => 'active',
            'price' => '700',
            'description' => '<p>Steamed</p>',
            'specifications' => '<p>Steel body</p>',
            'is_featured' => true,
            'seo_meta_title' => 'Momo',
            'attributes' => [['name' => 'Color', 'value' => 'Red']],
        ])
        ->assertSessionHasNoErrors();

    $product = Product::where('name', 'Attribute Attempt')->firstOrFail();

    expect($product->getAttributes())->not->toHaveKeys(['attributes', 'description', 'specifications', 'is_featured', 'seo_meta_title']);

    $this->get(route('products.show', $product->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('product.price', 700)
            ->missing('product.attributes')
            ->missing('product.description')
            ->missing('product.specifications'));
});

test('the product seed importer sets each product image from its primary row', function () {
    $product = Product::factory()->create(['name' => 'Seeded Pump']);

    (new ProductImagesImport)->collection(collect([
        ['product_slug' => $product->slug, 'image_path' => 'side.png', 'is_primary' => 0, 'sort_order' => 1],
        ['product_slug' => $product->slug, 'image_path' => 'front.png', 'is_primary' => 1, 'sort_order' => 2],
        ['product_slug' => 'missing-product', 'image_path' => 'ghost.png', 'is_primary' => 1, 'sort_order' => 1],
    ]));

    expect($product->fresh()->image)->toBe(config('misc.uploads.directories.products').'/front.png');
});

test('the shared footer and storefront expose the single product image url', function () {
    cache()->forget('configuration');
    $product = Product::factory()->create([
        'status' => ProductStatus::Active,
        'image' => 'uploads/products/footer.png',
    ]);

    expect(configuration()['products'][0]['image'])->toEndWith('uploads/products/footer.png');

    $this->withoutVite()
        ->get(route('products.show', $product->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('product.image_url', fn (string $url) => str_ends_with($url, 'uploads/products/footer.png'))
            ->missing('product.images'));
});

test('consultation and service tables do not exist', function () {
    expect(Schema::hasTable('consultations'))->toBeFalse()
        ->and(Schema::hasTable('services'))->toBeFalse();
});

test('no consultation or service routes or permissions remain', function () {
    $isRemoved = fn (string $value): bool => preg_match('/consultation|admin\/services|admin\.services\.|product\.service\./', $value) === 1;

    $routes = collect(Route::getRoutes()->getRoutes())
        ->flatMap(fn ($route): array => [$route->uri(), (string) $route->getName()]);

    expect($routes->filter($isRemoved)->values()->all())->toBe([])
        ->and(collect(ProductPermission::values())->filter($isRemoved)->all())->toBe([]);
});
