<?php

use App\Modules\Product\Database\Seeders\ProductCategorySeeder;
use App\Modules\Product\Database\Seeders\ProductSeeder;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;

test('product category seeder loads categories', function () {
    $this->seed(ProductCategorySeeder::class);

    $category = ProductCategory::where('slug', 'wiring-cables')->first();

    expect(ProductCategory::count())->toBe(30)
        ->and($category)->not->toBeNull();
});

test('product seeder seeds the full catalog hierarchy and products from csv', function () {
    $this->seed(ProductSeeder::class);

    expect(ProductCategory::count())->toBe(30)
        ->and(Product::count())->toBe(30);

    $product = Product::with('category')->where('sku', 'SKU-ELEC-001')->firstOrFail();

    expect($product->category)->not->toBeNull()
        ->and($product->status)->toBe(ProductStatus::Active);
});
