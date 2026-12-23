import { yen } from '@/Modules/Order/admin/composables/orders/desk';

import { dayLong, localDay } from '../../composables/dashboard';
import type { SalesStats } from '../../types/dashboard';

import { Bars, shortYen } from './Bars';

/** Restaurant and Uber sales for each of the last ten days. */
export function LastDays({ days }: { days: SalesStats['days'] }) {
    const before = days.slice(0, -1);
    const average = before.length
        ? before.reduce((sum, day) => sum + day.restaurant + day.uber, 0) /
          before.length
        : 0;

    return (
        <section className="card ten">
            <header>
                <h2>Last 10 days</h2>
                <p>{yen(average)} a day on average</p>
            </header>
            <Bars
                stacked
                rows={days.map((day) => ({
                    label: String(localDay(day.date).getDate()),
                    long: dayLong(day.date),
                    v: [day.restaurant, day.uber],
                }))}
                series={[
                    { name: 'Restaurant', c: 's1' },
                    { name: 'Uber', c: 's2' },
                ]}
                fmt={yen}
                axis={shortYen}
                label="Last 10 days"
            />
        </section>
    );
}
