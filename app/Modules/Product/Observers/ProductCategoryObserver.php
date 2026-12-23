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

    /**
     * Refresh the cached menus after a create, update or restore (restoring saves the model).
     */
    public function saved(ProductCategory $category): void
    {
        $this->forgetMenus();
    }

    public function deleted(ProductCategory $category): void
    {
        $this->forgetMenus();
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

    /**
     * Drop the cached storefront category menu and footer lists (see categoryMenu() and configuration()).
     */
    private function forgetMenus(): void
    {
        Cache::forget('category_menu');
        Cache::forget('configuration');
    }
}
