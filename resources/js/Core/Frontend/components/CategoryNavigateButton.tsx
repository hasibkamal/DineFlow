import { router } from '@inertiajs/react';
import React from 'react';

import type { Category } from '@/Core/Frontend/types';
import { buildCategoryProductsUrl } from '@/Core/Frontend/utils/productLinks';

interface CategoryNavigateButtonProps {
    category: Category;
}

const CategoryNavigateButton: React.FC<CategoryNavigateButtonProps> = ({
    category,
}) => {
    const handleCategoryClick = () => {
        router.visit(
            buildCategoryProductsUrl({
                categorySlug: category.slug,
            }),
        );
    };

    return (
        <>
            <div className="pl-0 md:pl-4">
                <h3
                    onClick={handleCategoryClick}
                    className="group-hover line-clamp-1 text-sm leading-tight font-medium text-muted-foreground hover:text-electric-400"
                >
                    {String(category?.name ?? '')}
                </h3>
            </div>
        </>
    );
};

export default CategoryNavigateButton;
