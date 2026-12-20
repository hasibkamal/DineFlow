import { Link } from '@inertiajs/react';
import { clsx } from 'clsx';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { yen } from '@/Modules/Product/admin/components/menu/format';
import { index as ordersIndex } from '@/routes/admin/orders';
import type { SalesStats } from '../../types/dashboard';
import { Card } from './Card';

/** Live order counts, each linking to the matching order list. */
export function HappeningNow({ now }: { now: SalesStats['now'] }) {
    const rows = [
        {
            icon: 'requests',
            label: 'Cancel requests',
            count: now.cancel_requests,
            status: 'cancel-request',
            hot: now.cancel_requests > 0,
        },
        {
            icon: 'pending',
            label: 'Pending orders',
            note: now.unpaid > 0 ? `${yen(now.unpaid)} not paid yet` : null,
            count: now.pending,
            status: 'pending',
        },
        {
            icon: 'completed',
            label: 'Completed today',
            count: now.completed,
            status: 'completed',
        },
        {
            icon: 'cancelled',
            label: 'Cancelled today',
            count: now.canceled,
            status: 'canceled',
        },
    ];

    return (
        <Card title="Happening now" className="lg:col-span-3">
            <ul className="-mx-2 space-y-1">
                {rows.map((row) => (
                    <li key={row.label}>
                        <Link
                            href={ordersIndex.url({
                                query: { order_status: row.status },
                            })}
                            className={clsx(
                                'flex min-h-12 items-center gap-3 rounded-[10px] px-2 py-1.5 font-semibold hover:bg-[#F4F6F8]',
                                row.hot &&
                                    'bg-[#FCE9E7] text-[#C8372D] hover:bg-[#FAD9D5]',
                            )}
                        >
                            <NavIcon
                                name={row.icon}
                                className={row.hot ? '' : 'text-[#58636F]'}
                            />
                            <span className="flex-1 leading-tight">
                                {row.label}
                                {row.note && (
                                    <small className="block text-[13px] font-medium text-[#58636F]">
                                        {row.note}
                                    </small>
                                )}
                            </span>
                            <b className="text-lg font-extrabold tabular-nums">
                                {row.count}
                            </b>
                        </Link>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
