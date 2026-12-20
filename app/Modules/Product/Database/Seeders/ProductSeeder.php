<?php

namespace App\Modules\Product\Database\Seeders;

use App\Modules\Product\Imports\ProductImagesImport;
use App\Modules\Product\Imports\ProductsImport;
use Illuminate\Database\Seeder;
use Maatwebsite\Excel\Facades\Excel;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call(ProductCategorySeeder::class);

        Excel::import(
            new ProductsImport,
            app_path('Modules/Product/Database/Data/products.xlsx'),
        );

        Excel::import(
            new ProductImagesImport,
            app_path('Modules/Product/Database/Data/product_images.xlsx'),
        );
    }
}
