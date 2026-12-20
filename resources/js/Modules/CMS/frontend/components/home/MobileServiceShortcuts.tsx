import { SignalIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import { LayoutGrid, Mail } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Shortcut {
    label: string;
    icon: LucideIcon;
    to: string;
}

const SHORTCUTS: Shortcut[] = [
    { label: 'All\nProducts', icon: LayoutGrid, to: '/products' },
    { label: 'Request for\nQuotation', icon: SignalIcon, to: '/rfqs/create' },
    { label: 'Send your\nInquiry', icon: Mail, to: '/inquiries/create' },
];

const MobileServiceShortcuts = () => (
    <div className="flex items-start justify-around border-t border-gray-100 bg-white px-2 py-3">
        {SHORTCUTS.map(({ label, icon: Icon, to }) => (
            <Link
                key={label}
                href={to}
                className="flex flex-1 flex-col items-center gap-1.5 text-center"
            >
                <Icon className="h-6 w-6 text-primary" strokeWidth={1.5} />
                <span className="text-[10px] leading-tight whitespace-pre-line text-gray-600">
                    {label}
                </span>
            </Link>
        ))}
    </div>
);

export default MobileServiceShortcuts;
