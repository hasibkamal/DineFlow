export interface AssignedRole {
    id: number;
    name: string;
    type: string;
    guard_name: string;
}

export interface Permission {
    id: number;
    name: string;
    guard_name: string;
    module: string;
    roles?: AssignedRole[];
    roles_count?: number;
    created_at: string;
    updated_at?: string;
}

export interface PermissionPaginated {
    data: Permission[];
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

export interface PermissionFilters {
    search?: string;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
}
