export interface Role {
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
}

export interface UserWithRoles {
    id: number;
    name: string;
    email: string;
    type: string;
    email_verified_at: string | null;
    roles: Role[];
    permissions?: Permission[];
    created_at: string;
    updated_at: string;
}

export interface UserWithRolesPaginated {
    data: UserWithRoles[];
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

export interface UserRoleFilters {
    search?: string;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
}

export type PermissionGroups = Record<string, Permission[]>;
