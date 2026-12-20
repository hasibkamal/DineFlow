import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

import { Footer } from '@/Core/Frontend/components/Footer';
import { HeaderTop } from '@/Core/Frontend/components/Header/HeaderTop';
import { useCartStore } from '@/Core/Frontend/stores/useCartStore';
import { ToastContainer } from '@/Core/Frontend/utils/toast';

export default function FrontendLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { auth } = usePage().props;
    const userId = auth?.user?.id ?? null;

    // Deferred until after the initial hydration commit so the first client
    // render still matches the cart-less SSR markup, instead of racing ahead
    // of hydrateRoot and leaking the real localStorage cart state into it.
    //
    // Ownership is reconciled only once the stored cart is actually in memory —
    // reconciling before that would compare against empty state and stamp the
    // wrong owner — and again whenever the signed-in user changes.
    useEffect(() => {
        void Promise.resolve(useCartStore.persist.rehydrate()).then(() =>
            useCartStore
                .getState()
                .syncOwner(userId === null ? null : String(userId)),
        );
    }, [userId]);

    return (
        <div
            className="frontend-root bg-background text-foreground antialiased"
            data-theme-primary="navy"
        >
            <ToastContainer />

            <HeaderTop />

            <main className="z-10 bg-background">{children}</main>

            <div className="w-full">
                <div className="w-full border-t border-border">
                    <Footer />
                </div>
            </div>
        </div>
    );
}
