<?php

use App\Modules\CMS\Models\Configuration;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia;

test('product show page has no variants or currency', function () {
    $product = Product::factory()->create([
        'status' => ProductStatus::Active,
    ]);

    $response = $this->get(route('products.show', $product->slug));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) {
        $props = $page->toArray()['props'];

        expect($props['product'])->not->toHaveKeys(['variants', 'has_variants', 'currency', 'sub_category', 'sub_category_id']);
    });
});

test('product show page shares the restaurant name and no phone number, now the whatsapp button is gone', function () {
    Cache::forget('configuration');
    Configuration::factory()->create(['restaurant_name' => 'DineFlow Kitchen']);

    $product = Product::factory()->create(['status' => ProductStatus::Active]);

    $this->get(route('products.show', $product->slug))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('configuration.configuration.restaurant_name', 'DineFlow Kitchen')
            ->missing('configuration.configuration.phone'));
});
