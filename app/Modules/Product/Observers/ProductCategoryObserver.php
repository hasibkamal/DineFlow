<?php

namespace App\Modules\Product\Observers;

use App\Modules\Product\Models\ProductCategory;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class ProductCategoryObserver
{
    /**
     * Generate the slug from the name when creating.
     */
    public function creating(ProductCategory $category): void
    {
        $category->slug = generateSlug($category->name, $category);
    }

    /**
     * Regenerate the slug when the name changes.
     */
    public function updating(ProductCategory $category): void
    {
        if ($category->isDirty('name')) {
            $category->slug = generateSlug($category->name, $category);
        } elseif (blank($category->slug)) {
            $category->slug = $category->getOriginal('slug');
        }
    }

    /**
     * Cascade the delete to the category's products.
     */
    public function deleting(ProductCategory $category): void
    {
        $category->products()->get()->each(fn ($product) => $product->delete());
    }

    public function created(ProductCategory $category): void
    {
        Cache::forget('web_menu');
        Cache::forget('configuration');
    }

    public function updated(ProductCategory $category): void
    {
        Cache::forget('web_menu');
        Cache::forget('configuration');
    }

    /**
     * Remove the stored photo once the category is permanently deleted.
     */
    public function forceDeleted(ProductCategory $category): void
    {
        if ($category->image) {
            Storage::disk('public')->delete($category->image);
        }
    }
}
