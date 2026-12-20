import {
    ArrowRightStartOnRectangleIcon,
    ChevronDownIcon,
    ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { usePermission } from '@/Core/Frontend/composables/usePermission';
import { filterAccountMenu } from '@/Core/Frontend/navigation';
import { logout } from '@/routes';

/**
 * Keeps a nav item active on its detail routes, e.g. /order-requests/12.
 * The Profile item also stays active on /edit-profile, since editing is
 * reached from the Profile page and isn't a separate sidebar entry.
 */
const isActivePath = (currentPath: string, href: string): boolean =>
    currentPath === href ||
    currentPath.startsWith(`${href}/`) ||
    (href === '/profile' && currentPath === '/edit-profile');

export function Sidebar() {
    const page = usePage();
    const { permissions } = usePermission();
    const user = page.props.auth?.user;
    const currentPath = page.url.split('?')[0];
    const photoPath = user?.profile?.photo;
    const avatarUrl = photoPath ? `/storage/${photoPath}` : undefined;
    const hasValidImage = Boolean(avatarUrl);
    const userSidebar = filterAccountMenu(user?.type, permissions);

    const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

    return (
        <div>
            {/* Mobile Dropdown */}
            <div className="lg:hidden">
                <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-border bg-card p-3 transition-all"
                >
                    <div className="flex flex-row items-center">
                        <div className="relative h-10 w-10">
                            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-muted">
                                {hasValidImage ? (
                                    <img
                                        src={avatarUrl}
                                        width={40}
                                        height={40}
                                        className="h-10 w-10 rounded-full object-cover"
                                        alt={user?.name?.[0] || 'U'}
                                    />
                                ) : (
                                    <div className="flex items-center justify-center text-xl font-semibold">
                                        {user?.name?.charAt(0) || 'U'}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="ml-3">
                            <h5 className="text-md text-left leading-none font-semibold text-foreground">
                                {user?.name}
                            </h5>
                            <p className="text-sm text-muted-foreground">
                                {user?.email}
                            </p>
                        </div>
                    </div>
                    {isDropdownOpen ? (
                        <ChevronUpIcon className="h-5 w-5 text-muted-foreground" />
                    ) : (
                        <ChevronDownIcon className="h-5 w-5 text-muted-foreground" />
                    )}
                </button>

                {isDropdownOpen && (
                    <div className="mt-1 overflow-hidden rounded-lg border border-border bg-card">
                        {userSidebar.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="flex cursor-pointer items-center border-b border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted"
                                onClick={() => setIsDropdownOpen(false)}
                            >
                                <item.Icon className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />
                                {item.name}
                            </Link>
                        ))}
                        <Link
                            href={logout()}
                            as="button"
                            className="flex w-full cursor-pointer items-center px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted"
                        >
                            <ArrowRightStartOnRectangleIcon className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />
                            Logout
                        </Link>
                    </div>
                )}
            </div>

            {/* Desktop Sidebar */}
            <div className="hidden w-full shrink-0 lg:block">
                <div className="sticky top-4 rounded-xl border border-border bg-card p-5">
                    {/* Avatar Section */}
                    <div className="mb-6 flex flex-row items-center border-b border-border pb-5">
                        <div className="relative h-16 w-16">
                            <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-primary/20 bg-muted">
                                {hasValidImage ? (
                                    <img
                                        src={avatarUrl}
                                        width={64}
                                        height={64}
                                        className="h-16 w-16 rounded-full object-cover"
                                        alt={user?.name?.[0] || 'U'}
                                    />
                                ) : (
                                    <div className="flex items-center justify-center text-xl font-semibold">
                                        {user?.name?.charAt(0) || 'U'}
                                    </div>
                                )}
                            </div>
                            <div className="absolute right-0 bottom-0 h-4 w-4 rounded-full border-2 border-background bg-primary"></div>
                        </div>
                        <div className="ml-3">
                            <div>
                                <h5 className="text-left text-lg leading-none font-semibold text-foreground">
                                    {user?.name}
                                </h5>
                                <p className="text-sm text-muted-foreground">
                                    {user?.email}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Menu Items */}
                    {userSidebar.map((item) => {
                        const isActive = isActivePath(currentPath, item.href);

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`mb-1 inline-flex w-full items-center rounded-md px-4 py-3 text-sm font-medium transition-colors hover:bg-muted ${
                                    isActive
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <item.Icon
                                    className={`mr-3 h-4 w-4 shrink-0 ${
                                        isActive
                                            ? 'text-primary'
                                            : 'text-muted-foreground'
                                    }`}
                                    aria-hidden={true}
                                />
                                {item.name}
                            </Link>
                        );
                    })}

                    {/* Logout Button */}
                    <Link
                        href={logout()}
                        as="button"
                        className="group mt-2 flex w-full cursor-pointer items-center rounded-md border-t border-border px-4 pt-4 pb-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-red-50 hover:text-destructive"
                    >
                        <ArrowRightStartOnRectangleIcon className="mr-3 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-red-500" />
                        Logout
                    </Link>
                </div>
            </div>
        </div>
    );
}
