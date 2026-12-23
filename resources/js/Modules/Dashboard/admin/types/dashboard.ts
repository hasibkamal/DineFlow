/** Active products show on the staff menu; hidden ones do not. */
export type CatalogStatus = 'active' | 'hidden';

/** Product counts by status, excluding archived rows. */
export type CatalogStatBlock = Record<CatalogStatus, number> & {
    total: number;
};

export interface CategoryStatBlock {
    categories: number;
}

export interface RecentCatalogItem {
    id: number;
    name: string;
    image: string | null;
    status: CatalogStatus | null;
    created_at: string | null;
}

export interface RecentProduct extends RecentCatalogItem {
    category: string | null;
}

export interface CoreDashboardData {
    products: CatalogStatBlock;
    catalog: CategoryStatBlock;
    recent_products: RecentProduct[];
    sales: SalesStats;
}

/** The sales of the picked period and floor activity (see DashboardRepository::getSalesStats). */
export interface SalesStats {
    total: number;
    orders: number;
    average: number;
    uber: number;
    payments: { cash: number; card: number; paypay: number };
    /** The compared sales: the same weekday last week, or the same number of days before. */
    compare: { total: number; from: string; days: number };
    now: {
        cancel_requests: number;
        print_requests: number;
        pending: number;
        unpaid: number;
        completed: number;
        canceled: number;
    };
    tables: { number: string; since: string | null; order_id: number | null }[];
    hours: { hour: number; current: number; previous: number }[];
    best: {
        product_id: number | null;
        name: string;
        name_ja: string | null;
        art: string | null;
        price: number;
        quantity: number;
        amount: number;
    }[];
    days: { date: string; restaurant: number; uber: number }[];
    months: { year: number; current: number[]; previous: number[] };
}

/** The picked period and the dates it covers (Y-m-d). */
export interface DashboardFilters {
    period: string;
    from: string;
    to: string;
}
