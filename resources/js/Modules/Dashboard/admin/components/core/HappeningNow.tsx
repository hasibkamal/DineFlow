import { Link } from '@inertiajs/react';
import clsx from 'clsx';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { yen } from '@/Modules/Order/admin/composables/orders/desk';
import { index as ordersIndex } from '@/routes/admin/orders';
import { index as printRequestsIndex } from '@/routes/admin/print-requests';

import type { SalesStats } from '../../types/dashboard';

import { num } from './Bars';

const list = (status: string) =>
    ordersIndex.url({ query: { order_status: status } });

/** What needs attention now, each row linking to its order list. */
export function HappeningNow({ now }: { now: SalesStats['now'] }) {
    const rows = [
        {
            icon: 'requests',
            label: 'Cancel requests',
            count: now.cancel_requests,
            href: list('cancel-request'),
            hot: now.cancel_requests > 0,
        },
        {
            icon: 'printer',
            label: 'Print requests',
            count: now.print_requests,
            href: printRequestsIndex.url(),
        },
        {
            icon: 'pending',
            label: 'Pending orders',
            note: `${yen(now.unpaid)} not paid yet`,
            count: now.pending,
            href: list('pending'),
        },
        {
            icon: 'completed',
            label: 'Completed orders',
            count: now.completed,
            href: list('completed'),
        },
        {
            icon: 'cancelled',
            label: 'Cancelled orders',
            count: now.canceled,
            href: list('canceled'),
        },
    ];

    return (
        <section className="card now">
            <h2>Happening now</h2>
            <ul className="todo">
                {rows.map((row) => (
                    <li key={row.label}>
                        <Link
                            href={row.href}
                            className={clsx(row.hot && 'hot')}
                        >
                            <NavIcon name={row.icon} className="ic" />
                            <span>
                                {row.label}
                                {row.note ? <small>{row.note}</small> : null}
                            </span>
                            <b>{num(row.count)}</b>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
