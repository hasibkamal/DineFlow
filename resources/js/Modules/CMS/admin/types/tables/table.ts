export type DiningTableStatus = 'active' | 'inactive';

export interface DiningTable {
    id: number;
    number: string;
    status: DiningTableStatus | null;
    is_archive: boolean;
    created_by: number | null;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
}

export interface DiningTablePaginated {
    data: DiningTable[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: Array<{ url: string | null; label: string; active: boolean }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export interface DiningTableFormData {
    number: string;
    status: DiningTableStatus;
    is_archive: boolean;
}

export interface DiningTableFilters {
    search?: string;
    status?: DiningTableStatus | 'all';
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
    per_page?: number;
}

/** A table's running order: its total so far and when it began. */
export interface TableOccupancy {
    amount: number;
    since: string;
}
