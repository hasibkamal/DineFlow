/**
 * Canonical type definitions for the User module.
 *
 * Source of truth: UserResource.php → toArray()
 * Used by: Show, Edit, Index, UserCreateForm, UserEditForm, useUsersTable
 *
 * Import path aliases:
 *   pages / hooks  → '@/Modules/User/admin'  (re-exported from index)
 *   components     → '../types/users/user-profile'
 */

// ─── Profile type ────────────────────────────────────────────────────────────

/** Values that live on the users table (users.type). */
export type UserType = 'customer' | 'company' | 'vendor' | 'core';

// ─── Core entity ─────────────────────────────────────────────────────────────

/**
 * Shape returned by UserResource::toArray().
 * All fields are present on every response; nullable ones are null when unset.
 */
export interface UserProfile {
    // ── UserProfile PK / FKs ─────────────────────────────────────────────
    id: number;
    user_id: number;

    // ── From users table (always eager-loaded) ────────────────────────────
    name: string | null; // users.name
    email: string | null; // users.email
    phone: string | null; // users.phone
    user_type: UserType | null; // users.type
    roles: string[]; // users.roles (Spatie)

    // ── Identity ─────────────────────────────────────────────────────────
    designation: string | null;
    code: string | null;
    /**
     * Full public URL: asset('storage/' + photo_path).
     * null when no photo has been uploaded.
     */
    photo: string | null;

    // ── Contact ──────────────────────────────────────────────────────────
    alternative_email: string | null;
    alternative_phone: string | null;

    // ── Personal ─────────────────────────────────────────────────────────
    dob: string | null;
    blood_group: string | null;

    // ── Documents ────────────────────────────────────────────────────────
    nid: string | null;
    passport: string | null;
    birth_certificate: string | null;
    tin: string | null;

    // ── Address ──────────────────────────────────────────────────────────
    address: string | null;
    post_code: string | null; // varchar(20)
    country: string | null; // varchar(100)
    division: string | null; // varchar(100)
    city: string | null; // varchar(100)
    area: string | null; // varchar(100)
    zone: string | null; // varchar(100)

    // ── Preferences ──────────────────────────────────────────────────────
    preferred_language: string; // default 'en'

    // ── Activity ─────────────────────────────────────────────────────────
    last_login_at: string | null; // ISO 8601
    last_login_ip: string | null;

    // ── Audit (defaultFields macro) ───────────────────────────────────────
    status: string | null; // string(30) nullable
    is_archive: boolean;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;

    // ── Timestamps ───────────────────────────────────────────────────────
    created_at: string; // ISO 8601
    updated_at: string; // ISO 8601
    deleted_at: string | null; // ISO 8601
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface UserProfilePaginated {
    data: UserProfile[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    path: string;
    first_page_url: string;
    last_page_url: string;
    next_page_url: string | null;
    prev_page_url: string | null;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}

// ─── Filters ─────────────────────────────────────────────────────────────────

export interface UserProfileFilters {
    search?: string;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
    per_page?: number;
}
