<?php

namespace App\Modules\Product\Imports;

use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ProductsImport implements ToCollection, WithHeadingRow
{
    public function __construct() {}

    public function collection(Collection $collection): void
    {
        $categoriesBySlug = ProductCategory::all()->keyBy('slug');

        foreach ($collection as $row) {
            $category = $categoriesBySlug[$row['category_slug']] ?? null;

            if ($category === null) {
                continue;
            }

            Product::updateOrCreate(
                ['slug' => $row['slug']],
                [
                    'category_id' => $category->id,
                    'name' => $row['name'],
                    'price' => (int) ($row['price'] ?? 0),
                    'sort_order' => (int) $row['sort_order'],
                    'status' => ProductStatus::Active->value,
                    'created_by' => 1,
                    'updated_by' => 1,
                ],
            );
        }
    }
}
