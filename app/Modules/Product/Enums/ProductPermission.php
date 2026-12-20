<?php

namespace App\Modules\Product\Enums;

/**
 * Product module permissions.
 */
enum ProductPermission: string
{
    case ProductView = 'product.view';
    case ProductCreate = 'product.create';
    case ProductEdit = 'product.edit';
    case ProductDelete = 'product.delete';
    case ProductViewAll = 'product.view-all';

    case ProductCategoryView = 'product.category.view';
    case ProductCategoryCreate = 'product.category.create';
    case ProductCategoryEdit = 'product.category.edit';
    case ProductCategoryDelete = 'product.category.delete';
    case ProductCategoryViewAll = 'product.category.view-all';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
