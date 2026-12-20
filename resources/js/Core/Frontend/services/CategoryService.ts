import type { Category } from '@/Core/Frontend/types';

interface ShowingCategoryResult {
    categories: Category[];
    error: string | null;
}

/**
 * Fetches active product categories from the backend for the Header menus.
 * The Header is a shared layout component, so it loads categories itself
 * instead of receiving them as page props.
 */
const getShowingCategory = async (): Promise<ShowingCategoryResult> => {
    try {
        const response = await fetch('/api/product-categories', {
            headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
            throw new Error(`Failed to load categories: ${response.status}`);
        }

        const data: Category[] = await response.json();

        return {
            categories: data.map((category) => ({
                id: category.id,
                name: category.name,
                slug: category.slug,
                image: category.image ?? undefined,
            })),
            error: null,
        };
    } catch {
        return { categories: [], error: 'Failed to load categories.' };
    }
};

export { getShowingCategory };
