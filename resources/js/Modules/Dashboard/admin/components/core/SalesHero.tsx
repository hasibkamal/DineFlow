import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { yen } from '@/Modules/Order/admin/composables/orders/desk';

import type { SalesStats } from '../../types/dashboard';

import { num } from './Bars';

const METHODS = [
    ['cash', 'Cash'],
    ['card', 'Card'],
    ['paypay', 'PayPay'],
] as const;

/** The period's sales against the compared period, its order figures and the payment split. */
export function SalesHero({
    sales,
    vsText,
}: {
    sales: SalesStats;
    vsText: string;
}) {
    const previous = sales.compare.total;
    const diff = previous
        ? Math.round((sales.total / previous - 1) * 100)
        : null;

    return (
        <section className="card hero">
            <h2>Sales</h2>
            <p className="huge">{yen(sales.total)}</p>
            {diff !== null ? (
                <p className="vs">
                    <b className={diff < 0 ? 'dn' : 'up'}>
                        <NavIcon
                            name={diff < 0 ? 'down' : 'up'}
                            className="ic"
                        />
                        {Math.abs(diff)}%
                    </b>{' '}
                    against {vsText} ({yen(previous)})
                </p>
            ) : null}
            <dl className="kp">
                <div>
                    <dt>Orders</dt>
                    <dd>{num(sales.orders)}</dd>
                </div>
                <div>
                    <dt>Average order</dt>
                    <dd>{yen(sales.average)}</dd>
                </div>
                <div>
                    <dt>Uber</dt>
                    <dd>{yen(sales.uber)}</dd>
                </div>
            </dl>
            <ul className="split">
                {METHODS.map(([key, label]) => (
                    <li key={key}>
                        <span>{label}</span>
                        <i>
                            <u
                                style={{
                                    width: `${sales.total ? (sales.payments[key] / sales.total) * 100 : 0}%`,
                                }}
                            />
                        </i>
                        <b>{yen(sales.payments[key])}</b>
                    </li>
                ))}
            </ul>
        </section>
    );
}
