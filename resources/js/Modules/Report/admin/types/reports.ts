/** The report period: the picker value and the dates it covers (Y-m-d). */
export interface ReportFilters {
    period: string;
    from: string | null;
    to: string | null;
    category?: number | null;
    product?: number | null;
}

/** One row of the item wise sales (with `day`) or item summary (without). */
export interface ItemSalesRow {
    product_id: number | null;
    name: string;
    name_ja: string | null;
    category_id: number | null;
    category: string;
    price: number;
    quantity: number;
    total: number;
    day?: string;
}

export interface DailySalesRow {
    day: string;
    orders: number;
    restaurant: number;
    uber: number;
    cash: number;
    card: number;
    paypay: number;
    total: number;
}

export interface CategoryOption {
    id: number;
    name: string;
}

export interface ProductOption {
    id: number;
    name: string;
    category_id: number | null;
}

/** A saved daily close. */
export interface DailyClose {
    id: number;
    date: string;
    orders: number;
    total: number;
    cash: number;
    card: number;
    paypay: number;
    uber: number;
    opening_cash: number;
    expected_cash: number;
    counted_cash: number;
    difference: number;
    counts: Record<string, number>;
    note: string | null;
    closed_by: string | null;
    closed_at: string | null;
}
