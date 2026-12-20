<?php

namespace App\Modules\Product\Imports;

use App\Modules\Product\Enums\ProductCategoryStatus;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ProductCategoriesImport implements ToCollection, WithHeadingRow
{
    public function __construct() {}

    public function collection(Collection $collection): void
    {
        foreach ($collection as $row) {
            ProductCategory::updateOrCreate(
                ['slug' => $row['slug']],
                [
                    'name' => $row['name'],
                    'sort_order' => (int) $row['sort_order'],
                    'status' => ProductCategoryStatus::Active->value,
                    'created_by' => 1,
                    'updated_by' => 1,
                ],
            );
        }
    }
}
