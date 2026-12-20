export interface Permission {
    id: number;
    name: string;
    guard_name: string;
    created_at?: string;
}

export interface Role {
    id: number;
    name: string;
    type: string;
    guard_name: string;
    permissions: Permission[];
    permissions_count?: number;
    created_at: string;
    updated_at: string;
}

export interface RolePaginated {
    data: Role[];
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

export interface RoleFilters {
    search?: string;
    type?: string;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
}

export type PermissionGroups = Record<string, Permission[]>;
