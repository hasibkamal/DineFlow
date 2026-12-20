import { create } from 'zustand';

const isServer = typeof window === 'undefined' || typeof document === 'undefined';

interface SidebarState {
    isExpanded: boolean;
    toggle: () => void;
    open: () => void;
    close: () => void;
}

// Always starts collapsed so the client's first render matches the server-rendered
// markup exactly. Reading matchMedia synchronously here (before React hydrates) would
// make this module's initial state diverge from the SSR output, which throws a
// hydration mismatch on SidebarToggleBtn's className. The real viewport state is
// synced afterwards via the Sidebar component's effect (Core/Admin/ui/Sidebar/index.tsx).
export const useSidebarStore = create<SidebarState>((set) => ({
    isExpanded: false,
    toggle: () => set((state) => ({ isExpanded: !state.isExpanded })),
    open: () => set({ isExpanded: true }),
    close: () => set({ isExpanded: false }),
}));

if (!isServer) {
    const updateBodyClass = (isExpanded: boolean) => {
        if (isExpanded) {
            document.body.classList.add('is-sidebar-open');
        } else {
            document.body.classList.remove('is-sidebar-open');
        }
    };

    useSidebarStore.subscribe((state, prevState) => {
        if (state.isExpanded !== prevState.isExpanded) {
            updateBodyClass(state.isExpanded);
        }
    });
}
