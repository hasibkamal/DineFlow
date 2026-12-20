import { useState } from 'react';
import { Header } from '@/Core/Admin/components/Header';
import { Sidebar } from '@/Core/Admin/components/Sidebar';
import { Tooltip } from '@/Core/Admin/components/Tooltip';

/** The admin shell from the MOMO's Cafe design: sidebar, top bar and page body. */
export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [navOpen, setNavOpen] = useState(false);

    return (
        <div className="momo-admin grid min-h-screen grid-cols-[minmax(0,1fr)] bg-[#F4F6F8] text-[#1B222B] [--margin-x:1.5rem] max-sm:[--margin-x:0.875rem] lg:grid-cols-[236px_minmax(0,1fr)]">
            <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
            <div className="min-w-0">
                <Header onMenu={() => setNavOpen(true)} />
                <main className="grid grid-cols-[minmax(0,1fr)] pb-10 [&>*:first-child]:mt-0!">
                    {children}
                </main>
            </div>
            <Tooltip />
        </div>
    );
}
