<?php

use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Inertia\Testing\AssertableInertia;

test('product list filters by category slug', function () {
    $category = ProductCategory::factory()->create();
    $otherCategory = ProductCategory::factory()->create();

    $matching = Product::factory()->create([
        'category_id' => $category->id,
        'status' => ProductStatus::Active,
    ]);
    Product::factory()->create([
        'category_id' => $otherCategory->id,
        'status' => ProductStatus::Active,
    ]);

    $response = $this->get(route('products.index', ['category' => $category->slug]));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) use ($matching, $category) {
        $props = $page->toArray()['props'];

        expect($props['filters']['category'])->toBe($category->slug);
        expect(collect($props['products']['data'])->pluck('id')->all())->toBe([$matching->id]);
    });
});

test('product list ignores an unknown filter slug instead of erroring', function () {
    Product::factory()->create(['status' => ProductStatus::Active]);

    $response = $this->get(route('products.index', ['category' => 'does-not-exist']));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) {
        expect($page->toArray()['props']['filters']['category'])->toBe('does-not-exist');
    });
});

test('product list defaults to sort order ascending with unordered products last', function () {
    $unordered = Product::factory()->create(['sort_order' => null, 'status' => ProductStatus::Active]);
    $second = Product::factory()->create(['sort_order' => 2, 'status' => ProductStatus::Active]);
    $first = Product::factory()->create(['sort_order' => 1, 'status' => ProductStatus::Active]);

    $response = $this->get(route('products.index'));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) use ($unordered, $second, $first) {
        $props = $page->toArray()['props'];

        expect($props['filters']['sort_by'])->toBe('sort_order');
        expect($props['filters']['sort_direction'])->toBe('asc');
        expect(collect($props['products']['data'])->pluck('id')->all())->toBe([$first->id, $second->id, $unordered->id]);
    });
});

test('product list falls back to sort order for an unknown sort column', function () {
    $second = Product::factory()->create(['sort_order' => 2, 'status' => ProductStatus::Active]);
    $first = Product::factory()->create(['sort_order' => 1, 'status' => ProductStatus::Active]);

    $response = $this->get(route('products.index', ['sort_by' => 'unknown']));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) use ($second, $first) {
        $props = $page->toArray()['props'];

        expect($props['filters']['sort_by'])->toBe('sort_order');
        expect(collect($props['products']['data'])->pluck('id')->all())->toBe([$first->id, $second->id]);
    });
});
