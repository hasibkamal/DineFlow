<?php

namespace App\Modules\Product\Policies;

use App\Models\User;
use App\Modules\Product\Enums\ProductPermission;
use App\Modules\Product\Models\Product;

class ProductPolicy
{
    /**
     * Determine whether the user can view any products.
     */
    public function viewAny(User $user): bool
    {
        return $user->can(ProductPermission::ProductViewAll->value) || $user->can(ProductPermission::ProductView->value);
    }

    /**
     * Determine whether the user can view the product.
     */
    public function view(User $user, Product $product): bool
    {
        return $user->can(ProductPermission::ProductView->value);
    }

    /**
     * Determine whether the user can create products.
     */
    public function create(User $user): bool
    {
        return $user->can(ProductPermission::ProductCreate->value);
    }

    /**
     * Determine whether the user can update the product.
     */
    public function update(User $user, Product $product): bool
    {
        return $user->can(ProductPermission::ProductEdit->value);
    }

    /**
     * Determine whether the user can delete the product.
     */
    /**
     * Changing the menu order of the products in a category.
     */
    public function reorder(User $user): bool
    {
        return $user->can(ProductPermission::ProductEdit->value);
    }

    public function delete(User $user, Product $product): bool
    {
        return $user->can(ProductPermission::ProductDelete->value);
    }

    /**
     * Determine whether the user can restore the product.
     */
    public function restore(User $user, Product $product): bool
    {
        return $user->can(ProductPermission::ProductDelete->value);
    }

    /**
     * Determine whether the user can permanently delete the product.
     */
    public function forceDelete(User $user, Product $product): bool
    {
        return $user->can(ProductPermission::ProductDelete->value);
    }
}
