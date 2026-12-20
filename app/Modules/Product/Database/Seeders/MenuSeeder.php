<?php

namespace App\Modules\Product\Database\Seeders;

use App\Modules\Product\Enums\ProductCategoryStatus;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Database\Seeder;

/**
 * Seeds the MOMO's Cafe menu: its categories in menu order and every item, active and priced.
 * Safe to run again: existing categories and items are matched by name and updated.
 */
class MenuSeeder extends Seeder
{
    public function run(): void
    {
        /** @var array{categories: list<array{key: string, name: string, name_ja: string, art: string}>, items: list<array{int, string, string, string, int, string}>} $menu */
        $menu = require app_path('Modules/Product/Database/Data/menu.php');

        $categoryIds = [];

        foreach ($menu['categories'] as $position => $category) {
            $categoryIds[$category['key']] = ProductCategory::query()->updateOrCreate(
                ['name' => $category['name']],
                [
                    'name_ja' => $category['name_ja'],
                    'art' => $category['art'],
                    'sort_order' => $position + 1,
                    'status' => ProductCategoryStatus::Active,
                    'is_archive' => false,
                ],
            )->id;
        }

        foreach ($menu['items'] as $position => [$referenceId, $name, $nameJa, $categoryKey, $price, $art]) {
            Product::query()->updateOrCreate(
                ['category_id' => $categoryIds[$categoryKey], 'name' => $name],
                [
                    'name_ja' => $nameJa !== '' ? $nameJa : null,
                    'art' => $art,
                    'price' => $price,
                    'sort_order' => $position + 1,
                    'status' => ProductStatus::Active,
                    'is_archive' => false,
                ],
            );
        }
    }
}
