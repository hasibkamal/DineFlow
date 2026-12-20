export type ProductCategory = {
    id: number;
    name: string;
    name_ja?: string | null;
    slug: string;
    status?: string | null;
    image_url?: string | null;
    art?: string | null;
};

export type Product = {
    id: number;
    category_id: number | null;
    /** Only present when the route eager-loads the relation. */
    category?: ProductCategory | null;
    name: string;
    /** Japanese name for the staff menu; the English name shows when empty. */
    name_ja: string | null;
    slug: string;
    /** Tax-included price in whole yen. */
    price: number;
    sort_order: number | null;
    is_archive: boolean;
    status: ProductStatus | null;
    /** Stored path under the public disk. */
    image: string | null;
    /** Resolved public URL from Storage::url(image). */
    image_url: string | null;
    /** Dish illustration spec, shown when there is no photo. */
    art: string | null;
    created_at: string;
    updated_at: string;
};

export type ProductPaginated = {
    data: Product[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: { url: string | null; label: string; active: boolean }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
};

/** Active products show on the staff menu; hidden ones do not. */
export type ProductStatus = 'active' | 'hidden';

export type ProductStats = Record<ProductStatus, number>;

export type ProductFilters = {
    search?: string;
    status?: ProductStatus | 'all';
    category?: number | string;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
    per_page?: number;
};

/** The admin product form, as the design lays it out. */
export type CreateProductInput = {
    category_id: number | null;
    name: string;
    name_ja: string;
    /** Whole yen, kept as typed until submit. */
    price: string;
    sort_order: string;
    status: ProductStatus;
    image: File | null;
};

export type UpdateProductInput = CreateProductInput & {
    id: number;
};
