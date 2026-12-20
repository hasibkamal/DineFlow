import {
    ChatBubbleLeftRightIcon,
    ClipboardDocumentCheckIcon,
    ClipboardDocumentListIcon,
    CubeIcon,
    DocumentTextIcon,
    KeyIcon,
    Squares2X2Icon,
    UserCircleIcon,
    UsersIcon,
} from '@heroicons/react/24/outline';
import type { ElementType } from 'react';

import { can } from '@/Core/Shared/utils/permission';

/** Mirrors the backend `App\Modules\User\Enums\UserType` string values. */
export type UserType = 'core' | 'company' | 'vendor' | 'customer';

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
 * Customers stay entirely on the frontend (their own inquiries/orders/RFQs).
 * Vendor/Company users get their type-specific modules, and Core users the
 * backend dashboard.
 *
 * Each item's `permission` mirrors the value granted in `config/rbac/*.php`
 * for that user type, so the menu only ever shows links the signed-in
 * user is actually authorized to open.
 */
export const accountMenuItems: AccountMenuItem[] = [
    // Customer
    {
        name: 'Orders',
        href: '/orders',
        Icon: ClipboardDocumentListIcon,
        userTypes: ['customer'],
        permission: 'web.order.view',
    },
    {
        name: 'Requests',
        href: '/order-requests',
        Icon: DocumentTextIcon,
        userTypes: ['customer'],
        permission: 'web.order.request.view',
    },
    {
        name: 'RFQs',
        href: '/rfqs',
        Icon: ClipboardDocumentCheckIcon,
        userTypes: ['customer'],
        permission: 'web.rfq.view',
    },
    {
        name: 'Inquiries',
        href: '/inquiries',
        Icon: ChatBubbleLeftRightIcon,
        userTypes: ['customer'],
        permission: 'web.inquiry.view',
    },

    // Vendor
    {
        name: 'Vendor RFQs',
        href: '/admin/vendor-rfqs',
        Icon: CubeIcon,
        userTypes: ['vendor'],
        permission: 'vendor.rfq.view',
    },
    {
        name: 'Purchase Orders',
        href: '/admin/purchase-orders',
        Icon: DocumentTextIcon,
        userTypes: ['vendor'],
        permission: 'purchase-order.view',
    },

    // Company
    {
        name: 'Order Requests',
        href: '/admin/order-requests',
        Icon: DocumentTextIcon,
        userTypes: ['company'],
        permission: 'order.request.view',
    },
    {
        name: 'Orders',
        href: '/admin/orders',
        Icon: ClipboardDocumentListIcon,
        userTypes: ['company'],
        permission: 'order.view',
    },
    {
        name: 'RFQs',
        href: '/admin/rfqs',
        Icon: ClipboardDocumentCheckIcon,
        userTypes: ['company'],
        permission: 'rfq.view',
    },
    {
        name: 'Inquiries',
        href: '/admin/inquiries',
        Icon: ChatBubbleLeftRightIcon,
        userTypes: ['company'],
        permission: 'inquiry.view',
    },

    // Core
    {
        name: 'Dashboard',
        href: '/admin/dashboard/core',
        Icon: Squares2X2Icon,
        userTypes: ['core'],
        permission: 'dashboard.core.view',
    },
    {
        name: 'Orders',
        href: '/admin/orders',
        Icon: ClipboardDocumentListIcon,
        userTypes: ['core'],
        permission: 'order.view',
    },
    {
        name: 'Products',
        href: '/admin/products',
        Icon: CubeIcon,
        userTypes: ['core'],
        permission: 'product.view',
    },
    {
        name: 'Users',
        href: '/admin/users',
        Icon: UsersIcon,
        userTypes: ['core'],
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
