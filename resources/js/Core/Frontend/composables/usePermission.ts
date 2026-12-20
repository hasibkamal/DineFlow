import { usePage } from '@inertiajs/react';

import { can } from '@/Core/Shared/utils/permission';

export interface UsePermissionReturn {
    permissions: string[];
    /** Whether the current user holds `required` (any one listed permission is enough; undefined always passes). */
    can: (required?: string | string[]) => boolean;
}

export function usePermission(): UsePermissionReturn {
    const { auth } = usePage().props;

    return {
        permissions: auth.permissions,
        can: (required) => can(auth.permissions, required),
    };
}
