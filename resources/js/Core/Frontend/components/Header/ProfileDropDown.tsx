import {
    ArrowRightStartOnRectangleIcon,
    UserIcon,
} from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';
import React, { useEffect, useRef, useState } from 'react';
import { FiUser } from 'react-icons/fi';

// Internal imports
import { usePermission } from '@/Core/Frontend/composables/usePermission';
import { filterAccountMenu } from '@/Core/Frontend/navigation';
import { login, logout } from '@/routes';

const ProfileDropDown: React.FC = () => {
    const { auth } = usePage().props;
    const { permissions } = usePermission();
    const userInfo = auth.user;
    const accountMenuItems = filterAccountMenu(userInfo?.type, permissions);
    const photoPath = userInfo?.profile?.photo;
    const avatarUrl = photoPath ? `/storage/${photoPath}` : undefined;
    const hasValidImage = Boolean(avatarUrl);
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);

        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <>
            {userInfo ? (
                <div className="group relative" ref={containerRef}>
                    {/* Trigger */}
                    <button
                        type="button"
                        onClick={() => setOpen((prev) => !prev)}
                        className="-m-1.5 flex cursor-pointer items-center p-1.5"
                    >
                        <span className="sr-only">Open user menu</span>

                        {hasValidImage ? (
                            <img
                                src={avatarUrl}
                                width={32}
                                height={32}
                                className="h-8 w-8 rounded-full bg-muted object-cover ring-2 ring-white"
                                alt={userInfo?.name?.[0] || 'U'}
                            />
                        ) : (
                            <div className="border-rounded-full flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/80 bg-primary/10 text-center text-xl font-bold">
                                {userInfo?.name?.charAt(0) || 'U'}
                            </div>
                        )}
                    </button>

                    {/* Dropdown panel */}
                    <div
                        className={`${
                            open
                                ? 'visible opacity-100'
                                : 'pointer-events-none invisible opacity-0'
                        } absolute top-full right-0 z-50 mt-2 w-64 transition-all duration-200 ease-in-out lg:group-hover:pointer-events-auto lg:group-hover:visible lg:group-hover:opacity-100`}
                    >
                        {/* Triangle arrow */}
                        <div className="absolute -top-2 right-6 z-10 h-4 w-4 rotate-45 bg-white" />

                        {/* Panel */}
                        <div
                            onClick={() => setOpen(false)}
                            className="relative z-20 overflow-hidden rounded-xl bg-white shadow-lg"
                        >
                            {/* Header — user info */}
                            <div className="flex items-center gap-3 border-b border-gray-100 bg-gray-50 px-4 py-3">
                                {hasValidImage ? (
                                    <img
                                        src={avatarUrl}
                                        width={36}
                                        height={36}
                                        className="h-9 w-9 rounded-full object-cover ring-2 ring-white"
                                        alt={userInfo?.name || 'User'}
                                    />
                                ) : (
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                        <UserIcon className="h-5 w-5 text-primary" />
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold text-gray-900">
                                        {userInfo?.name || 'User'}
                                    </div>
                                    <div className="truncate text-xs text-gray-500">
                                        {userInfo?.email}
                                    </div>
                                </div>
                            </div>

                            {/* Nav items */}
                            <div className="py-1.5">
                                {accountMenuItems.map(
                                    ({ name, href, Icon }) => (
                                        <Link
                                            key={name}
                                            href={href}
                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
                                        >
                                            <Icon className="h-[18px] w-[18px] shrink-0 text-gray-400" />
                                            {name}
                                        </Link>
                                    ),
                                )}
                            </div>

                            {/* Sign out */}
                            <div className="border-t border-gray-100 py-1.5">
                                <Link
                                    href={logout()}
                                    as="button"
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-red-50 hover:text-red-600"
                                >
                                    <ArrowRightStartOnRectangleIcon className="h-[18px] w-[18px] shrink-0 text-gray-400" />
                                    Logout
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <Link href={login()} className="-m-1.5 flex items-center p-1.5">
                    <span className="sr-only">Open user menu</span>

                    <FiUser
                        className="h-6 w-6 text-gray-600"
                        aria-hidden="true"
                    />
                </Link>
            )}
        </>
    );
};

export default ProfileDropDown;
