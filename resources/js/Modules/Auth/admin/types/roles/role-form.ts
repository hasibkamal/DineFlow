export interface TypeOption {
    value: string;
    label: string;
}

/** Payload shape for the Create Role sheet (POST /admin/roles). */
export interface RoleCreateFormData {
    name: string;
    type: string;
}

/** Payload shape for the Edit Role sheet (PUT /admin/roles/:id). */
export interface RoleEditFormData {
    name: string;
    type: string;
}
