<?php

namespace App\Modules\Product\Database\Seeders;

use App\Modules\Product\Imports\ProductCategoriesImport;
use Illuminate\Database\Seeder;
use Maatwebsite\Excel\Facades\Excel;

class ProductCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Excel::import(
            new ProductCategoriesImport,
            app_path('Modules/Product/Database/Data/product_categories.xlsx'),
        );
    }
}
