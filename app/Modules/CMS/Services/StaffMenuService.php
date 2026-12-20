<?php

namespace App\Modules\CMS\Services;

use App\Modules\CMS\Models\Table;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Support\Facades\Storage;

/**
 * The tables and the menu the staff ordering screens work with.
 */
class StaffMenuService
{
    /**
     * Active tables in natural number order.
     *
     * @return list<array{id: string}>
     */
    public function tables(): array
    {
        return Table::active()
            ->withoutArchived()
            ->orderByNumber()
            ->pluck('number')
            ->map(fn (string $number) => ['id' => $number])
            ->values()
            ->all();
    }

    /**
     * Active categories in their sort order.
     *
     * @return list<array{id: int, name: string, name_ja: string|null, art: string|null}>
     */
    public function categories(): array
    {
        return ProductCategory::active()
            ->sorted()
            ->get()
            ->map(fn (ProductCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'name_ja' => $category->name_ja,
                'art' => $category->art,
            ])
            ->values()
            ->all();
    }

    /**
     * Active products of active categories.
     *
     * @return list<array{id: int, name: string, name_ja: string|null, category_id: int|null, price: int, image: string|null, art: string|null}>
     */
    public function items(): array
    {
        return Product::query()
            ->withoutArchived()
            ->active()
            ->whereIn('category_id', ProductCategory::active()->select('id'))
            ->orderByRaw('sort_order IS NULL')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'name_ja' => $product->name_ja,
                'category_id' => $product->category_id,
                'price' => $product->price,
                'image' => $product->image ? Storage::url($product->image) : null,
                'art' => $product->art,
            ])
            ->values()
            ->all();
    }
}
