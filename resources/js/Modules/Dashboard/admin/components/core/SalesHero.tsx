import { yen } from '@/Modules/Product/admin/components/menu/format';
import type { SalesStats } from '../../types/dashboard';
import { Card } from './Card';

const weekday = (offsetDays: number): string =>
    new Date(Date.now() - offsetDays * 86_400_000).toLocaleDateString('en-GB', {
        weekday: 'short',
    });

/** Today's sales total, its change against the same weekday last week, and the payment split. */
export function SalesHero({ sales }: { sales: SalesStats }) {
    const change =
        sales.last_week > 0
            ? Math.round(
                  ((sales.total - sales.last_week) / sales.last_week) * 100,
              )
            : null;
    const payments = [
        ['Cash', sales.payments.cash],
        ['Card', sales.payments.card],
        ['PayPay', sales.payments.paypay],
    ] as const;
    const largest = Math.max(1, ...payments.map(([, amount]) => amount));

    return (
        <Card title="Sales" className="lg:col-span-5">
            <p className="text-[46px] leading-none font-extrabold tracking-tight tabular-nums">
                {yen(sales.total)}
            </p>
            <p className="mt-2 text-[15px] text-[#58636F]">
                {change !== null && (
                    <b
                        className={
                            change >= 0 ? 'text-[#1E8A4C]' : 'text-[#C8372D]'
                        }
                    >
                        {change >= 0 ? '▲' : '▼'} {Math.abs(change)}%
                    </b>
                )}{' '}
                against last {weekday(7)} ({yen(sales.last_week)})
            </p>

            <dl className="mt-4 flex gap-8 border-b border-[#DADFE5] pb-4">
                {(
                    [
                        ['Orders', String(sales.orders)],
                        ['Average order', yen(sales.average)],
                    ] as const
                ).map(([label, value]) => (
                    <div key={label}>
                        <dt className="text-sm text-[#58636F]">{label}</dt>
                        <dd className="text-xl font-bold tabular-nums">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>

            <ul className="mt-3 space-y-2">
                {payments.map(([label, amount]) => (
                    <li
                        key={label}
                        className="grid grid-cols-[64px_1fr_90px] items-center gap-3 text-[15px] font-semibold"
                    >
                        {label}
                        <span className="h-2 rounded bg-[#EEF1F4]">
                            <span
                                className="block h-2 rounded bg-[#1F5FBF]"
                                style={{
                                    width: `${(amount / largest) * 100}%`,
                                }}
                            />
                        </span>
                        <b className="text-right tabular-nums">{yen(amount)}</b>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
