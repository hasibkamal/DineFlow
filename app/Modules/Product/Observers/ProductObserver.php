<?php

namespace App\Modules\Product\Observers;

use App\Modules\Product\Models\Product;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class ProductObserver
{
    /**
     * Generate the slug from the name when creating.
     */
    public function creating(Product $product): void
    {
        $product->slug = generateSlug($product->name, $product);
    }

    /**
     * Regenerate the slug when the name changes.
     */
    public function updating(Product $product): void
    {
        if ($product->isDirty('name')) {
            $product->slug = generateSlug($product->name, $product);
        } elseif (blank($product->slug)) {
            $product->slug = $product->getOriginal('slug');
        }
    }

    public function created(Product $product): void
    {
        Cache::forget('configuration');
    }

    public function updated(Product $product): void
    {
        Cache::forget('configuration');
    }

    /**
     * Remove the stored photo once the product is permanently deleted.
     */
    public function forceDeleted(Product $product): void
    {
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }
    }
}
