export interface ProductCategory {
    id: number;
    name: string;
    /** Japanese name for the staff menu; the English name shows when empty. */
    name_ja: string | null;
    slug: string;
    /** Dish illustration spec shown for the category. */
    art: string | null;
    /** Stored photo path on the public disk. */
    image: string | null;
    /** Resolved public URL from Storage::url(image). */
    image_url: string | null;
    sort_order: number;
    status: string | null;
    products_count?: number;
    created_at: string;
    updated_at: string;
}

export interface ProductCategoryPaginated {
    data: ProductCategory[];
    current_page: number;
    from: number;
    last_page: number;
    links: Array<{ url: string | null; label: string; active: boolean }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

export interface ProductCategoryFilters {
    search?: string;
    active?: string;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
    per_page?: number;
}

/** The fields the add/edit category form sends. */
export interface ProductCategoryInput {
    name: string;
    name_ja: string;
    image: File | null;
}
