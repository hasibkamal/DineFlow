interface CategoryLinkParams {
    categorySlug?: string | null;
}

/**
 * Builds a `/products` listing URL filtered by category, matching the query
 * param `ProductController::index()` reads. It resolves the category via
 * `findBySlug()`, so a slug must be passed here, not an ID.
 */
export function buildCategoryProductsUrl({
    categorySlug,
}: CategoryLinkParams): string {
    return categorySlug
        ? `/products?${new URLSearchParams({ category: categorySlug }).toString()}`
        : '/products';
}
