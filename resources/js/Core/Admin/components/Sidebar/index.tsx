import { Link, usePage } from '@inertiajs/react';
import { clsx } from 'clsx';
import { useMemo } from 'react';
import {
    filterNavigationByPermissions,
    filterNavigationByUserType,
    navigation,
    settingsNav,
} from '@/Core/Admin/navigation';
import type { NavigationTree } from '@/Core/Admin/navigation';
import { logout } from '@/routes';
import { index as staffTables } from '@/routes/cms/tables';
import { activeNavItem } from './activeNav';
import { NavIcon } from './NavIcon';

const linkClass =
    'flex min-h-10 w-full items-center gap-[11px] rounded-[9px] px-2.5 py-1 text-left text-[15px] font-semibold text-[#1B222B] no-underline hover:bg-[#F4F6F8] max-lg:min-h-[46px]';

/** The visible admin navigation for the signed-in user, with its active item. */
export function useAdminNavigation() {
    const page = usePage();
    const { auth } = page.props;

    const groups = useMemo(
        () =>
            filterNavigationByUserType(
                filterNavigationByPermissions(
                    [...navigation, settingsNav],
                    auth.permissions,
                ),
                auth.user.type,
            ),
        [auth.permissions, auth.user.type],
    );

    return { groups, active: activeNavItem(groups, page.url) };
}

function NavLink({
    item,
    active,
    onNavigate,
}: {
    item: NavigationTree;
    active: boolean;
    onNavigate: () => void;
}) {
    const { adminCounts } = usePage().props;
    const count = item.badge ? (adminCounts?.[item.badge] ?? 0) : null;

    return (
        <Link
            href={item.path!}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={clsx(
                linkClass,
                active &&
                    'bg-[#E8F0FB]! font-bold text-[#184C99] [&_svg]:text-[#1F5FBF]',
            )}
        >
            <NavIcon name={item.icon ?? 'menu'} className="text-[#58636F]" />
            <span className="flex-1">{item.title}</span>
            {count !== null && (
                <b
                    className={clsx(
                        'grid h-[22px] min-w-[22px] place-items-center rounded-[11px] px-1.5 text-[13px] tabular-nums',
                        item.hot && count > 0
                            ? 'bg-[#C8372D] text-white'
                            : 'bg-[#E6EAEF]',
                    )}
                >
                    {count}
                </b>
            )}
        </Link>
    );
}

/**
 * The admin sidebar from the MOMO's Cafe design: brand, grouped links with
 * order badges, a link to the staff ordering screen and sign out. Fixed on
 * large screens, a drawer below `lg`.
 */
export function Sidebar({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const { groups, active } = useAdminNavigation();

    return (
        <>
            <div
                className={clsx(
                    'fixed inset-0 z-40 bg-[rgba(20,28,38,.45)] lg:hidden',
                    !open && 'hidden',
                )}
                onClick={onClose}
                aria-hidden="true"
            />
            <nav
                aria-label="Admin"
                className={clsx(
                    'fixed inset-y-0 left-0 z-50 w-[min(284px,86vw)] [scrollbar-width:thin] overflow-auto border-r border-[#DADFE5] bg-white px-2.5 pt-3 pb-5 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0',
                    'transition-transform duration-200 ease-out',
                    open ? 'translate-x-0' : '-translate-x-[102%]',
                )}
            >
                <div className="flex items-center gap-2.5 px-2 pt-1 pb-2.5">
                    <img
                        src="/images/momos-logo.png"
                        alt="MOMO's Cafe"
                        width={44}
                        height={40}
                        className="h-10 w-auto rounded-lg"
                    />
                    <span className="text-[17px] font-extrabold tracking-tight text-[#1B222B]">
                        MOMO&apos;s Cafe
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="ml-auto grid size-10 place-items-center rounded-[9px] text-[#58636F] hover:bg-[#F4F6F8] lg:hidden"
                    >
                        <NavIcon name="close" />
                    </button>
                </div>

                {groups.map((group) =>
                    group.childs ? (
                        <div key={group.id}>
                            <p className="px-2.5 pt-3.5 pb-1 text-[13px] font-bold text-[#58636F]">
                                {group.title}
                            </p>
                            {group.childs.map((item) => (
                                <NavLink
                                    key={item.id}
                                    item={item}
                                    active={active?.id === item.id}
                                    onNavigate={onClose}
                                />
                            ))}
                        </div>
                    ) : (
                        <NavLink
                            key={group.id}
                            item={group}
                            active={active?.id === group.id}
                            onNavigate={onClose}
                        />
                    ),
                )}

                <p className="px-2.5 pt-3.5 pb-1 text-[13px] font-bold text-[#58636F]">
                    Staff
                </p>
                <a href={staffTables.url()} className={linkClass}>
                    <NavIcon name="staff" className="text-[#58636F]" />
                    <span className="flex-1">Staff ordering screen</span>
                </a>
                <Link
                    href={logout()}
                    as="button"
                    className={linkClass}
                    data-test="logout-button"
                >
                    <NavIcon name="out" className="text-[#58636F]" />
                    <span className="flex-1">Sign out</span>
                </Link>
            </nav>
        </>
    );
}
