import { useSyncExternalStore } from 'react';
import { useAdminNavigation } from '@/Core/Admin/components/Sidebar';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';

function subscribeOnline(onChange: () => void): () => void {
    window.addEventListener('online', onChange);
    window.addEventListener('offline', onChange);

    return () => {
        window.removeEventListener('online', onChange);
        window.removeEventListener('offline', onChange);
    };
}

/**
 * The admin top bar from the MOMO's Cafe design: the menu button (below
 * `lg`), the current section's title and the printer connection status.
 */
export function Header({ onMenu }: { onMenu: () => void }) {
    const { active } = useAdminNavigation();
    const online = useSyncExternalStore(
        subscribeOnline,
        () => navigator.onLine,
        () => true,
    );

    return (
        <header className="sticky top-0 z-30 flex items-center gap-3.5 bg-[#F4F6F8] px-(--margin-x) py-3.5 max-sm:gap-2.5 max-sm:py-2.5">
            <button
                type="button"
                onClick={onMenu}
                aria-label="Open menu"
                className="grid size-10 place-items-center rounded-[9px] border border-[#DADFE5] bg-white text-[#1B222B] lg:hidden"
            >
                <NavIcon name="menu" />
            </button>
            <h1 className="mr-auto truncate text-2xl font-extrabold tracking-tight text-[#1B222B] max-sm:text-[21px]">
                {active?.title ?? 'Admin'}
            </h1>
            <span className="flex items-center gap-[7px] text-sm whitespace-nowrap text-[#58636F] max-sm:hidden">
                <NavIcon name="printer" className="size-[19px]" />
                Printer
                <b className={online ? 'text-[#1E8A4C]' : 'text-[#C8372D]'}>
                    {online ? 'connected' : 'offline'}
                </b>
            </span>
        </header>
    );
}
