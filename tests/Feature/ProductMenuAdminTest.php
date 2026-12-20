<?php

use App\Models\User;
use App\Modules\Product\Database\Seeders\MenuSeeder;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect([
        'product.view', 'product.view-all', 'product.create', 'product.edit', 'product.delete',
        'product.category.view', 'product.category.create', 'product.category.edit', 'product.category.delete',
    ])->each(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
});

/**
 * @param  list<string>  $permissions
 */
function menuAdmin(array $permissions = [
    'product.view', 'product.view-all', 'product.create', 'product.edit', 'product.delete',
    'product.category.view', 'product.category.create', 'product.category.edit', 'product.category.delete',
]): User
{
    $user = User::factory()->create();
    $role = Role::firstOrCreate(['name' => 'Menu Admin Test Role '.md5(implode(',', $permissions))]);
    $role->syncPermissions($permissions);
    $user->assignRole($role);

    return $user;
}

/* ---------- menu seeder ---------- */

test('the menu seeder adds the reference categories and items, published and priced', function () {
    $this->seed(MenuSeeder::class);

    expect(ProductCategory::count())->toBe(10)
        ->and(Product::count())->toBe(97)
        ->and(Product::where('status', '!=', ProductStatus::Active->value)->count())->toBe(0)
        ->and(Product::whereNull('price')->count())->toBe(0)
        ->and(ProductCategory::orderBy('sort_order')->pluck('name')->first())->toBe('Breakfast');

    $naan = Product::where('name', 'Garlic Naan')->sole();

    expect($naan->name_ja)->toBe('ガーリックナン')
        ->and((float) $naan->price)->toBe(600.0)
        ->and($naan->art)->toBe('naan:garlic')
        ->and($naan->category->name)->toBe('Naan')
        ->and($naan->category->name_ja)->toBe('ナン');
});

test('the menu seeder can run again without duplicating anything', function () {
    $this->seed(MenuSeeder::class);
    $this->seed(MenuSeeder::class);

    expect(ProductCategory::count())->toBe(10)
        ->and(Product::count())->toBe(97);
});

/* ---------- products grid ---------- */

test('the products page lists the menu in order with per-category counts', function () {
    $curry = ProductCategory::factory()->create();
    $drinks = ProductCategory::factory()->create();
    $second = Product::factory()->create(['category_id' => $curry->id, 'sort_order' => 2]);
    $first = Product::factory()->create(['category_id' => $curry->id, 'sort_order' => 1]);
    Product::factory()->create(['category_id' => $drinks->id]);
    Product::factory()->create(['category_id' => $drinks->id, 'is_archive' => true]);

    $this->actingAs(menuAdmin())
        ->get(route('admin.products.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('products.data.0.id', $first->id)
            ->where('products.data.1.id', $second->id)
            ->where("categoryCounts.{$curry->id}", 2)
            ->where("categoryCounts.{$drinks->id}", 1));
});

test('the hidden filter lists every product not on the staff menu', function () {
    Product::factory()->create(['status' => ProductStatus::Active]);
    $hidden = Product::factory()->count(2)->create(['status' => ProductStatus::Hidden]);

    $this->actingAs(menuAdmin())
        ->get(route('admin.products.index', ['status' => 'hidden']))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('products.data', fn ($products) => collect($products)->pluck('id')->sort()->values()->all()
                === $hidden->pluck('id')->sort()->values()->all()));
});

test('the active switch hides an active product and shows it again', function () {
    $product = Product::factory()->create(['status' => ProductStatus::Active]);
    $admin = menuAdmin();

    $this->actingAs($admin)->post(route('admin.products.toggle-active', $product))->assertRedirect();
    expect($product->refresh()->status)->toBe(ProductStatus::Hidden);

    $this->actingAs($admin)->post(route('admin.products.toggle-active', $product))->assertRedirect();
    expect($product->refresh()->status)->toBe(ProductStatus::Active);
});

test('a hidden product is shown again by the active switch', function () {
    $product = Product::factory()->create(['status' => ProductStatus::Hidden]);

    $this->actingAs(menuAdmin())->post(route('admin.products.toggle-active', $product));

    expect($product->refresh()->status)->toBe(ProductStatus::Active);
});

test('the active switch needs the edit permission', function () {
    $product = Product::factory()->create(['status' => ProductStatus::Active]);

    $this->actingAs(menuAdmin(['product.view', 'product.view-all']))
        ->post(route('admin.products.toggle-active', $product))
        ->assertForbidden();

    expect($product->refresh()->status)->toBe(ProductStatus::Active);
});

test('a product keeps its Japanese name', function () {
    $admin = menuAdmin();

    $category = ProductCategory::factory()->create();

    $this->actingAs($admin)->post(route('admin.products.store'), [
        'category_id' => $category->id,
        'name' => 'Garlic Naan',
        'name_ja' => ' ガーリックナン ',
        'status' => 'active',
        'price' => '600',
    ])->assertSessionHasNoErrors();

    $product = Product::where('name', 'Garlic Naan')->sole();
    expect($product->name_ja)->toBe('ガーリックナン');

    $this->actingAs($admin)->put(route('admin.products.update', $product), [
        'category_id' => $category->id,
        'name' => 'Garlic Naan',
        'name_ja' => '',
        'status' => 'active',
        'price' => '600',
    ])->assertSessionHasNoErrors();

    expect($product->refresh()->name_ja)->toBeNull();
});

/* ---------- categories list ---------- */

test('the categories page lists every category in menu order with its product count', function () {
    $second = ProductCategory::factory()->create(['sort_order' => 2]);
    $first = ProductCategory::factory()->create(['sort_order' => 1, 'name_ja' => 'カレー']);
    Product::factory()->count(3)->create(['category_id' => $first->id]);
    Product::factory()->create(['category_id' => $first->id, 'is_archive' => true]);

    $this->actingAs(menuAdmin())
        ->get(route('admin.product-categories.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Product/Admin/categories/Index', false)
            ->where('categories.data.0.id', $first->id)
            ->where('categories.data.0.name_ja', 'カレー')
            ->where('categories.data.0.products_count', 3)
            ->where('categories.data.1.id', $second->id));
});

test('categories move up and down the menu order', function () {
    $a = ProductCategory::factory()->create(['sort_order' => 1]);
    $b = ProductCategory::factory()->create(['sort_order' => 2]);
    $c = ProductCategory::factory()->create(['sort_order' => 3]);
    $admin = menuAdmin();
    $order = fn () => ProductCategory::orderBy('sort_order')->pluck('id')->all();

    $this->actingAs($admin)->post(route('admin.product-categories.move', $c), ['direction' => 'up'])->assertRedirect();
    expect($order())->toBe([$a->id, $c->id, $b->id]);

    $this->actingAs($admin)->post(route('admin.product-categories.move', $a), ['direction' => 'down']);
    expect($order())->toBe([$c->id, $a->id, $b->id])
        ->and(ProductCategory::orderBy('sort_order')->pluck('sort_order')->all())->toBe([1, 2, 3]);
});

test('the first category cannot move up, nor the last one down', function () {
    $a = ProductCategory::factory()->create(['sort_order' => 1]);
    $b = ProductCategory::factory()->create(['sort_order' => 2]);
    $admin = menuAdmin();

    $this->actingAs($admin)->post(route('admin.product-categories.move', $a), ['direction' => 'up']);
    $this->actingAs($admin)->post(route('admin.product-categories.move', $b), ['direction' => 'down']);

    expect(ProductCategory::orderBy('sort_order')->pluck('id')->all())->toBe([$a->id, $b->id]);
});

test('moving a category needs a valid direction and the edit permission', function () {
    $category = ProductCategory::factory()->create();

    $this->actingAs(menuAdmin())
        ->post(route('admin.product-categories.move', $category), ['direction' => 'sideways'])
        ->assertSessionHasErrors('direction');

    $this->actingAs(menuAdmin(['product.category.view']))
        ->post(route('admin.product-categories.move', $category), ['direction' => 'up'])
        ->assertForbidden();
});

test('a category keeps its Japanese name', function () {
    Storage::fake('public');

    $this->actingAs(menuAdmin())->post(route('admin.product-categories.store'), [
        'name' => 'Curry',
        'name_ja' => 'カレー',
        'image' => UploadedFile::fake()->image('curry.jpg'),
        'description' => 'Curries',
        'status' => 'active',
        'sort_order' => 1,
    ])->assertSessionHasNoErrors();

    expect(ProductCategory::where('name', 'Curry')->sole()->name_ja)->toBe('カレー');
});
