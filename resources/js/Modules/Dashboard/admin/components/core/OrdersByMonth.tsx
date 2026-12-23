import { useState } from 'react';

import { MON } from '../../composables/dashboard';
import type { SalesStats } from '../../types/dashboard';

import { Bars, num } from './Bars';

/** Completed orders per month, this year or last year. */
export function OrdersByMonth({ months }: { months: SalesStats['months'] }) {
    const [lastYear, setLastYear] = useState(false);
    const year = lastYear ? months.year - 1 : months.year;
    const counts = lastYear ? months.previous : months.current;

    return (
        <section className="card mon">
            <header>
                <h2>Orders by month</h2>
                <select
                    aria-label="Year"
                    value={lastYear ? 'last' : 'this'}
                    onChange={(e) => setLastYear(e.target.value === 'last')}
                >
                    <option value="this">{months.year}</option>
                    <option value="last">{months.year - 1}</option>
                </select>
            </header>
            <Bars
                rows={counts.map((count, i) => ({
                    label: MON[i],
                    long: `${MON[i]} ${year}`,
                    v: [count],
                }))}
                series={[{ name: 'Orders', c: 's1' }]}
                fmt={num}
                label="Orders by month"
            />
        </section>
    );
}
