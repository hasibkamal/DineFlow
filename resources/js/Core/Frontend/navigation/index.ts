import {
    ClipboardDocumentListIcon,
    CubeIcon,
    KeyIcon,
    Squares2X2Icon,
    UserCircleIcon,
    UsersIcon,
} from '@heroicons/react/24/outline';
import type { ElementType } from 'react';

import { can } from '@/Core/Shared/utils/permission';

/** Mirrors the backend `App\Modules\User\Enums\UserType` string values. */
export type UserType = 'admin' | 'staff';

export interface AccountMenuItem {
    name: string;
    href: string;
    Icon: ElementType;
    /** User type(s) allowed to see this item. Undefined means visible to any user type. */
    userTypes?: UserType[];
    /** Permission required to see this item, mirroring the backend RBAC config. Undefined means always visible to allowed user types. */
    permission?: string;
}

/**
 * Account menu shown in the frontend Header ProfileDropdown and Sidebar.
 * Admin users get links into the admin; every user (admin or staff) gets
 * their own profile and password pages.
 *
 * Each item's `permission` mirrors the value granted in `config/rbac/*.php`
 * for that user type, so the menu only ever shows links the signed-in
 * user is actually authorized to open.
 */
export const accountMenuItems: AccountMenuItem[] = [
    // Admin
    {
        name: 'Dashboard',
        href: '/admin/dashboard/core',
        Icon: Squares2X2Icon,
        userTypes: ['admin'],
        permission: 'dashboard.core.view',
    },
    {
        name: 'Orders',
        href: '/admin/orders',
        Icon: ClipboardDocumentListIcon,
        userTypes: ['admin'],
        permission: 'order.view',
    },
    {
        name: 'Products',
        href: '/admin/products',
        Icon: CubeIcon,
        userTypes: ['admin'],
        permission: 'product.view',
    },
    {
        name: 'Users',
        href: '/admin/users',
        Icon: UsersIcon,
        userTypes: ['admin'],
        permission: 'user.view',
    },

    // All types
    {
        name: 'Profile',
        href: '/profile',
        Icon: UserCircleIcon,
        permission: 'web.user.profile.edit',
    },
    { name: 'Change Password', href: '/change-password', Icon: KeyIcon },
];

/** Whether `userType` satisfies an item's `userTypes` requirement (undefined always passes). */
export function hasUserType(
    userType: UserType | undefined,
    allowed?: UserType[],
): boolean {
    if (!allowed) {
        return true;
    }

    return userType !== undefined && allowed.includes(userType);
}

/** Filters the account menu down to the items the given user type and permissions allow. */
export function filterAccountMenu(
    userType: UserType | undefined,
    permissions: string[],
): AccountMenuItem[] {
    return accountMenuItems.filter(
        (item) =>
            hasUserType(userType, item.userTypes) &&
            can(permissions, item.permission),
    );
}
