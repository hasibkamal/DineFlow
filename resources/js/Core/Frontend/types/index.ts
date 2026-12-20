// ===================== Category Types =====================

export interface Category {
    _id?: string;
    id?: number;
    name: string;
    slug: string;
    image?: string;
    icon?: string;
    description?: string;
    parent?: string;
    productCount?: number;
    [key: string]: unknown;
}
