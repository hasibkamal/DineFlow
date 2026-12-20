<?php

namespace App\Modules\Product\Imports;

use App\Modules\Product\Models\Product;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

/**
 * Sets each product's single `image` from the seed sheet. A product may have
 * several rows there; its primary row wins, otherwise the lowest sort order.
 */
class ProductImagesImport implements ToCollection, WithHeadingRow
{
    public function collection(Collection $collection): void
    {
        $directory = config('misc.uploads.directories.products');

        $collection
            ->filter(fn ($row) => filled($row['product_slug'] ?? null) && filled($row['image_path'] ?? null))
            ->groupBy('product_slug')
            ->each(function (Collection $rows, string $slug) use ($directory): void {
                $chosen = $rows
                    ->sortBy(fn ($row) => [(bool) ($row['is_primary'] ?? false) ? 0 : 1, (int) ($row['sort_order'] ?? 0)])
                    ->first();

                Product::where('slug', $slug)->update(['image' => $directory.'/'.$chosen['image_path']]);
            });
    }
}
