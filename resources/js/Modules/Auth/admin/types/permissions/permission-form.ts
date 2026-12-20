export interface GuardOption {
    value: string;
    label: string;
}

/** Payload shape for the Create Permission sheet (POST /admin/permissions). */
export interface PermissionCreateFormData {
    name: string;
    guard_name: string;
}

/** Payload shape for the Edit Permission sheet (PUT /admin/permissions/:id). */
export interface PermissionEditFormData {
    name: string;
    guard_name: string;
}
