import { Link } from '@inertiajs/react';

import {
    ago,
    TAKEOUT,
    tableName,
} from '@/Modules/Order/admin/composables/orders/desk';
import ordersRoutes from '@/routes/admin/orders';

import type { SalesStats } from '../../types/dashboard';

/** Every active table: green when empty, red with the time seated when occupied. */
export function TablesNow({
    tables,
    now,
}: {
    tables: SalesStats['tables'];
    now: number | null;
}) {
    return (
        <section className="card tabs">
            <header>
                <h2>Tables now</h2>
                <p className="lg">
                    <i className="g" />
                    Empty
                    <i className="r" />
                    Occupied
                </p>
            </header>
            <div className="mini">
                {tables.map((table) => {
                    const short =
                        table.number === TAKEOUT ? 'TO' : table.number;

                    return table.order_id ? (
                        <Link
                            key={table.number}
                            href={ordersRoutes.show.url(table.order_id)}
                            className="busy"
                            aria-label={`${tableName(table.number)}, Occupied`}
                        >
                            <b>{short}</b>
                            <small>
                                {now === null ? null : ago(table.since, now)}
                            </small>
                        </Link>
                    ) : (
                        <span
                            key={table.number}
                            aria-label={`${tableName(table.number)}, Empty`}
                        >
                            <b>{short}</b>
                        </span>
                    );
                })}
            </div>
        </section>
    );
}
