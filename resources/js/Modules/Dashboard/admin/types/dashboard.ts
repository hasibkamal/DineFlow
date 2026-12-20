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

/** Today's sales and floor activity (see DashboardRepository::getSalesStats). */
export interface SalesStats {
    total: number;
    last_week: number;
    orders: number;
    average: number;
    payments: { cash: number; card: number; paypay: number };
    now: {
        cancel_requests: number;
        pending: number;
        unpaid: number;
        completed: number;
        canceled: number;
    };
    tables: { number: string; since: string | null }[];
    hours: { hour: number; today: number; last_week: number }[];
    best: {
        name: string;
        name_ja: string | null;
        art: string | null;
        quantity: number;
        amount: number;
    }[];
    days: { date: string; total: number }[];
}
