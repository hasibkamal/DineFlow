import { can } from '@/Core/Shared/utils/permission';

export type NavigationType = 'root' | 'group' | 'collapse' | 'item' | 'divider';

/** Mirrors the backend `App\Modules\User\Enums\UserType` string values. */
export type UserType = 'admin' | 'staff';

export interface NavigationTree {
    id: string;
    type: NavigationType;
    path?: string;
    title?: string;
    icon?: string;
    childs?: NavigationTree[];
    /**
     * Permission name(s) required to see this item. Undefined means the
     * item is visible to any authenticated user. When multiple are given,
     * holding any one of them is enough. A 'root' item with childs is
     * shown when at least one child remains after filtering, regardless
     * of its own `permission`.
     */
    permission?: string | string[];
    /**
     * User type(s) allowed to see this item. Undefined means the item is
     * visible to any user type. A 'root' item with childs is shown when at
     * least one child remains after filtering, regardless of its own
     * `userTypes`.
     */
    userTypes?: UserType[];
    /** Key of the shared `adminCounts` prop to show as a badge. */
    badge?: 'pending' | 'cancelRequests' | 'printRequests';
    /** Show the badge in red when its count is above zero. */
    hot?: boolean;
}

/**
 * The admin sidebar, grouped like the MOMO's Cafe admin design. Each
 * 'group' holds 'item' links; `badge` names an `adminCounts` entry shown
 * as a count next to the link.
 */
export const navigation: NavigationTree[] = [
    {
        id: 'dashboard',
        type: 'item',
        path: '/admin/dashboard',
        title: 'Dashboard',
        icon: 'dashboard',
        userTypes: ['admin'],
        permission: 'dashboard.core.view',
    },
    {
        id: 'orders',
        type: 'group',
        title: 'Orders',
        childs: [
            {
                id: 'orders.pending',
                type: 'item',
                path: '/admin/orders?order_status=pending',
                title: 'Pending orders',
                icon: 'pending',
                badge: 'pending',
                permission: 'order.view',
            },
            {
                id: 'orders.print-requests',
                type: 'item',
                path: '/admin/print-requests',
                title: 'Print requests',
                icon: 'printer',
                badge: 'printRequests',
                permission: 'order.view',
            },
            {
                id: 'orders.cancel-requests',
                type: 'item',
                path: '/admin/orders?order_status=cancel-request',
                title: 'Cancel requests',
                icon: 'requests',
                badge: 'cancelRequests',
                hot: true,
                permission: 'order.view',
            },
            {
                id: 'orders.completed',
                type: 'item',
                path: '/admin/orders?order_status=completed',
                title: 'Completed orders',
                icon: 'completed',
                permission: 'order.view',
            },
            {
                id: 'orders.canceled',
                type: 'item',
                path: '/admin/orders?order_status=canceled',
                title: 'Cancelled orders',
                icon: 'cancelled',
                permission: 'order.view',
            },
            {
                id: 'orders.transactions',
                type: 'item',
                path: '/admin/transactions',
                title: 'Transactions',
                icon: 'transactions',
                permission: 'order.view',
            },
        ],
    },
    {
        id: 'menu',
        type: 'group',
        title: 'Menu',
        childs: [
            {
                id: 'menu.products',
                type: 'item',
                path: '/admin/products',
                title: 'Products',
                icon: 'products',
                permission: 'product.view',
            },
            {
                id: 'menu.categories',
                type: 'item',
                path: '/admin/product-categories',
                title: 'Categories',
                icon: 'categories',
                permission: 'product.category.view',
            },
        ],
    },
    {
        id: 'reports',
        type: 'group',
        title: 'Reports',
        childs: [
            {
                id: 'reports.item-sales',
                type: 'item',
                path: '/admin/reports/item-sales',
                title: 'Item wise sales',
                icon: 'itemsales',
                permission: 'report.view',
            },
            {
                id: 'reports.item-summary',
                type: 'item',
                path: '/admin/reports/item-summary',
                title: 'Item summary',
                icon: 'itemsummary',
                permission: 'report.view',
            },
            {
                id: 'reports.daily-sales',
                type: 'item',
                path: '/admin/reports/daily-sales',
                title: 'Daily sales',
                icon: 'daily',
                permission: 'report.view',
            },
            {
                id: 'reports.daily-close',
                type: 'item',
                path: '/admin/reports/daily-close',
                title: 'Daily close',
                icon: 'dayclose',
                permission: 'report.daily-close',
            },
        ],
    },
    {
        id: 'restaurant',
        type: 'group',
        title: 'Restaurant',
        childs: [
            {
                id: 'restaurant.tables',
                type: 'item',
                path: '/admin/cms/tables',
                title: 'Tables',
                icon: 'tables',
                permission: 'cms.table.view',
            },
            {
                id: 'restaurant.users',
                type: 'item',
                path: '/admin/users',
                title: 'Users',
                icon: 'users',
                permission: 'user.view',
            },
            {
                id: 'restaurant.settings',
                type: 'item',
                path: '/admin/cms/configuration',
                title: 'Settings',
                icon: 'settings',
                permission: 'cms.configuration.view',
            },
        ],
    },
    {
        id: 'system',
        type: 'group',
        title: 'System',
        childs: [
            {
                id: 'system.roles',
                type: 'item',
                path: '/admin/roles',
                title: 'Roles',
                icon: 'key',
                permission: 'role.view',
            },
            {
                id: 'system.permissions',
                type: 'item',
                path: '/admin/permissions',
                title: 'Permissions',
                icon: 'shield',
                permission: 'permission.view',
            },
            {
                id: 'system.user-roles',
                type: 'item',
                path: '/admin/user-roles',
                title: 'User roles',
                icon: 'users',
                permission: 'user-roles.access',
            },
        ],
    },
];

export const settingsNav: NavigationTree = {
    id: 'account',
    type: 'group',
    title: 'Account',
    childs: [
        {
            id: 'account.profile',
            type: 'item',
            path: '/admin/profile',
            title: 'Profile',
            icon: 'profile',
            permission: 'user.profile.edit',
        },
        {
            id: 'account.security',
            type: 'item',
            path: '/admin/security',
            title: 'Security',
            icon: 'lock',
            permission: 'user.security',
        },
    ],
};

export { can } from '@/Core/Shared/utils/permission';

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

/**
 * Walks a navigation tree, keeping only items `predicate` allows. A 'root'
 * item with childs is kept only if at least one child survives filtering,
 * regardless of whether the root itself matches the predicate.
 */
function filterNavigationTree(
    nav: NavigationTree[],
    predicate: (item: NavigationTree) => boolean,
): NavigationTree[] {
    return nav.reduce<NavigationTree[]>((visible, item) => {
        if (!predicate(item)) {
            return visible;
        }

        if (item.childs) {
            const childs = filterNavigationTree(item.childs, predicate);

            if (
                (item.type === 'root' || item.type === 'group') &&
                childs.length === 0
            ) {
                return visible;
            }

            visible.push({ ...item, childs });

            return visible;
        }

        visible.push(item);

        return visible;
    }, []);
}

/** Filters a navigation tree down to the items the given permissions allow. */
export function filterNavigationByPermissions(
    nav: NavigationTree[],
    permissions: string[],
): NavigationTree[] {
    return filterNavigationTree(nav, (item) =>
        can(permissions, item.permission),
    );
}

/** Filters a navigation tree down to the items the given user type allows. */
export function filterNavigationByUserType(
    nav: NavigationTree[],
    userType: UserType | undefined,
): NavigationTree[] {
    return filterNavigationTree(nav, (item) =>
        hasUserType(userType, item.userTypes),
    );
}
