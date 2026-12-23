<?php

namespace App\Modules\Product\Policies;

use App\Models\User;
use App\Modules\Product\Enums\ProductPermission;
use App\Modules\Product\Models\ProductCategory;

class ProductCategoryPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(ProductPermission::ProductCategoryViewAll->value) || $user->can(ProductPermission::ProductCategoryView->value);
    }

    public function view(User $user, ProductCategory $category): bool
    {
        return $user->can(ProductPermission::ProductCategoryView->value);
    }

    public function create(User $user): bool
    {
        return $user->can(ProductPermission::ProductCategoryCreate->value);
    }

    public function update(User $user, ProductCategory $category): bool
    {
        return $user->can(ProductPermission::ProductCategoryEdit->value);
    }

    /**
     * Changing the menu order of the categories.
     */
    public function reorder(User $user): bool
    {
        return $user->can(ProductPermission::ProductCategoryEdit->value);
    }

    public function delete(User $user, ProductCategory $category): bool
    {
        return $user->can(ProductPermission::ProductCategoryDelete->value);
    }
}
