<?php

use App\Models\User;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use App\Modules\Product\Services\ProductService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(['product.view', 'product.view-all', 'product.create', 'product.edit', 'product.delete'])
        ->each(fn ($name) => Permission::firstOrCreate(['name' => $name]));

    $this->category = ProductCategory::factory()->create();
});

function createUserWithProductPermissions(): User
{
    $user = User::factory()->create();

    $role = Role::firstOrCreate(['name' => 'Product Manager Test Role']);
    $role->givePermissionTo(['product.view', 'product.view-all', 'product.create', 'product.edit', 'product.delete']);
    $user->assignRole($role);

    return $user;
}

/**
 * The fields the product form sends, as the design asks for them.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function productFormData(ProductCategory $category, array $overrides = []): array
{
    return [
        'category_id' => $category->id,
        'name' => 'Chicken Momo',
        'name_ja' => '',
        'price' => '900',
        'status' => ProductStatus::Active->value,
        ...$overrides,
    ];
}

test('users without permission cannot access products', function () {
    $this->actingAs(User::factory()->create());
    $this->get(route('admin.products.index'))->assertForbidden();
});

test('storing a product saves the design fields and returns to its category', function () {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, [
        'name_ja' => 'チキンモモ',
    ]))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.products.index', ['category' => $this->category->id]));

    expect(Product::where('name', 'Chicken Momo')->firstOrFail())
        ->category_id->toBe($this->category->id)
        ->name_ja->toBe('チキンモモ')
        ->price->toBe(900)
        ->status->toBe(ProductStatus::Active)
        ->slug->toStartWith('chicken-momo');
});

test('an empty Japanese name is stored as null', function () {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category))
        ->assertSessionHasNoErrors();

    expect(Product::where('name', 'Chicken Momo')->firstOrFail()->name_ja)->toBeNull();
});

test('a product can be saved hidden from the staff menu', function () {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, [
        'status' => ProductStatus::Hidden->value,
    ]))->assertSessionHasNoErrors();

    expect(Product::where('name', 'Chicken Momo')->firstOrFail()->status)->toBe(ProductStatus::Hidden);
});

test('a product needs a name, a category, a price and a menu visibility', function (string $field) {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, [$field => '']))
        ->assertSessionHasErrors($field);

    expect(Product::count())->toBe(0);
})->with(['name', 'category_id', 'price', 'status']);

test('a product category must exist', function () {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, ['category_id' => 999999]))
        ->assertSessionHasErrors('category_id');
});

test('an invalid product price is rejected', function (mixed $price, string $message) {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, ['price' => $price]))
        ->assertSessionHasErrors(['price' => $message]);
})->with([
    'not a number' => ['abc', 'Enter the price in whole yen.'],
    'with sen' => ['349.99', 'Enter the price in whole yen.'],
    'negative' => [-1, 'The price field must be at least 0.'],
    'too large' => [10000001, 'The price field must not be greater than 10000000.'],
]);

test('a removed product status is rejected', function (string $status) {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, ['status' => $status]))
        ->assertSessionHasErrors('status');

    expect(Product::count())->toBe(0);
})->with(['draft', 'submitted', 'published', 'inactive']);

test('storing a product uploads its photo', function () {
    Storage::fake('public');
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, [
        'image' => UploadedFile::fake()->image('cover.png'),
    ]))->assertSessionHasNoErrors();

    $product = Product::where('name', 'Chicken Momo')->firstOrFail();

    expect($product->image)->toStartWith('uploads/products/');
    Storage::disk('public')->assertExists($product->image);
});

test('storing a product rejects a non-image or oversized photo', function (UploadedFile $file) {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, ['image' => $file]))
        ->assertSessionHasErrors('image');

    expect(Product::count())->toBe(0);
})->with([
    'pdf' => fn () => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'),
    'over 2 MB' => fn () => UploadedFile::fake()->image('huge.png')->size(3000),
]);

test('updating a product changes its fields and keeps the current photo', function () {
    Storage::fake('public');
    $path = UploadedFile::fake()->image('keep.png')->store('uploads/products', 'public');
    $product = Product::factory()->active()->create(['image' => $path, 'price' => 500]);
    $other = ProductCategory::factory()->create();
    $this->actingAs(createUserWithProductPermissions());

    $this->put(route('admin.products.update', $product), productFormData($other, [
        'name' => 'Renamed',
        'name_ja' => 'リネーム',
        'price' => '1200',
        'status' => ProductStatus::Hidden->value,
    ]))->assertRedirect(route('admin.products.index', ['category' => $other->id]));

    expect($product->fresh())
        ->name->toBe('Renamed')
        ->name_ja->toBe('リネーム')
        ->price->toBe(1200)
        ->category_id->toBe($other->id)
        ->status->toBe(ProductStatus::Hidden)
        ->image->toBe($path);
    Storage::disk('public')->assertExists($path);
});

test('the edit form replaces the photo through a spoofed put request', function () {
    Storage::fake('public');
    $old = UploadedFile::fake()->image('old.png')->store('uploads/products', 'public');
    $product = Product::factory()->create(['image' => $old]);
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.update', $product), productFormData($this->category, [
        '_method' => 'put',
        'name' => $product->name,
        'image' => UploadedFile::fake()->image('new.png'),
    ]))->assertRedirect(route('admin.products.index', ['category' => $this->category->id]));

    $product->refresh();

    expect($product->image)->not->toBe($old);
    Storage::disk('public')->assertMissing($old);
    Storage::disk('public')->assertExists($product->image);
});

test('a sort order beyond its ceiling is rejected', function () {
    $this->actingAs(createUserWithProductPermissions());

    $this->post(route('admin.products.store'), productFormData($this->category, ['sort_order' => '1000001']))
        ->assertSessionHasErrors('sort_order');
});

test('a sort order within range is accepted', function () {
    $this->actingAs(createUserWithProductPermissions());

    $response = $this->post(route('admin.products.store'), productFormData($this->category, ['sort_order' => '1000000']));

    $response->assertRedirect(route('admin.products.index', ['category' => $this->category->id]));
});

test('the product resource exposes the design fields and none of the removed ones', function () {
    $product = Product::factory()->create([
        'image' => 'uploads/products/cover.png',
        'name_ja' => 'モモ',
        'price' => 1500,
    ]);
    $this->actingAs(createUserWithProductPermissions());

    $this->get(route('admin.products.show', $product))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('product.price', 1500)
            ->where('product.name_ja', 'モモ')
            ->where('product.image', 'uploads/products/cover.png')
            ->where('product.image_url', fn (string $url) => str_ends_with($url, 'uploads/products/cover.png'))
            ->missing('product.images')
            ->missing('product.description')
            ->missing('product.specifications')
            ->missing('product.is_featured')
            ->missing('product.published_at')
            ->missing('product.seo_meta_title')
            ->missing('product.seo_og_image')
        );
});

test('products only keep the design columns', function () {
    expect(Schema::hasColumns('products', ['category_id', 'name', 'name_ja', 'slug', 'image', 'art', 'price', 'sort_order', 'status']))->toBeTrue();

    foreach (['description', 'specifications', 'is_featured', 'published_at', 'published_by', 'seo_meta_title', 'seo_meta_keywords', 'seo_meta_description', 'seo_canonical_url', 'seo_og_title', 'seo_og_description', 'seo_og_image'] as $column) {
        expect(Schema::hasColumn('products', $column))->toBeFalse("products.{$column} should be dropped");
    }

    expect(Schema::hasTable('product_images'))->toBeFalse();
});

test('force deleting a product removes its photo', function () {
    Storage::fake('public');
    $image = UploadedFile::fake()->image('cover.png')->store('uploads/products', 'public');
    $product = Product::factory()->create(['image' => $image]);

    app(ProductService::class)->forceDelete($product);

    expect(Product::withTrashed()->find($product->id))->toBeNull();
    Storage::disk('public')->assertMissing($image);
});

test('index exposes stats keyed by every ProductStatus value', function () {
    Product::factory()->active()->create();
    Product::factory()->count(2)->hidden()->create();
    $this->actingAs(createUserWithProductPermissions());

    $this->get(route('admin.products.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('stats.active', 1)
            ->where('stats.hidden', 2)
            ->missing('stats.draft')
            ->missing('stats.published')
        );
});

test('index exposes the sort order for each product', function () {
    $product = Product::factory()->create(['sort_order' => 7]);
    $this->actingAs(createUserWithProductPermissions());

    $response = $this->get(route('admin.products.index'));
    $response->assertOk();

    $data = collect($response->viewData('page')['props']['products']['data']);

    expect($data->firstWhere('id', $product->id)['sort_order'])->toBe(7);
});

test('index can be sorted by sort order in both directions', function () {
    $second = Product::factory()->create(['sort_order' => 2]);
    $third = Product::factory()->create(['sort_order' => 3]);
    $first = Product::factory()->create(['sort_order' => 1]);
    $this->actingAs(createUserWithProductPermissions());

    $ascending = $this->get(route('admin.products.index', ['sort_by' => 'sort_order', 'sort_direction' => 'asc']));
    expect(collect($ascending->viewData('page')['props']['products']['data'])->pluck('id')->all())
        ->toBe([$first->id, $second->id, $third->id]);

    $descending = $this->get(route('admin.products.index', ['sort_by' => 'sort_order', 'sort_direction' => 'desc']));
    expect(collect($descending->viewData('page')['props']['products']['data'])->pluck('id')->all())
        ->toBe([$third->id, $second->id, $first->id]);
});

test('index filters the product list by status', function (string $status) {
    $active = Product::factory()->active()->create();
    $hidden = Product::factory()->hidden()->create();
    $this->actingAs(createUserWithProductPermissions());

    $this->get(route('admin.products.index', ['status' => $status]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('products.total', 1)
            ->where('products.data.0.id', $status === 'active' ? $active->id : $hidden->id)
        );
})->with(['active', 'hidden']);

test('the product status enum offers only active and hidden', function () {
    expect(array_column(ProductStatus::cases(), 'value'))->toBe(['active', 'hidden']);
});

test('the create form receives the categories and the remaining statuses', function () {
    $this->actingAs(createUserWithProductPermissions());

    $this->get(route('admin.products.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Product/Admin/products/Create', false)
            ->where('statuses', ProductStatus::options())
            ->has('categories', 1)
        );
});

test('the publish and featured workflow is gone', function () {
    expect(Route::has('admin.products.publish'))->toBeFalse()
        ->and(Route::has('admin.products.toggle-featured'))->toBeFalse()
        ->and(Permission::where('name', 'product.publish')->exists())->toBeFalse();
});
