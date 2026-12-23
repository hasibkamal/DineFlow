<?php

use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Support\Facades\Cache;

/**
 * Seed both cached menu entries so a test can see which ones a model event clears.
 */
function primeMenuCaches(): void
{
    Cache::put('category_menu', ['stale' => true], 3600);
    Cache::put('configuration', ['stale' => true], 3600);
}

test('changing a category clears the cached category menu and configuration', function (string $event) {
    $category = ProductCategory::factory()->create();
    primeMenuCaches();

    match ($event) {
        'updated' => $category->update(['name' => 'Renamed']),
        'deleted' => $category->delete(),
        'restored' => tap($category)->delete()->restore(),
    };

    expect(Cache::has('category_menu'))->toBeFalse()
        ->and(Cache::has('configuration'))->toBeFalse();
})->with(['updated', 'deleted', 'restored']);

test('creating a category clears the cached category menu', function () {
    primeMenuCaches();

    ProductCategory::factory()->create();

    expect(Cache::has('category_menu'))->toBeFalse();
});

test('deleting or restoring a product clears the cached configuration', function () {
    $product = Product::factory()->create();

    Cache::put('configuration', ['stale' => true], 3600);
    $product->delete();
    expect(Cache::has('configuration'))->toBeFalse();

    Cache::put('configuration', ['stale' => true], 3600);
    $product->restore();
    expect(Cache::has('configuration'))->toBeFalse();
});
