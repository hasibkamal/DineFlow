import { yen } from '@/Modules/Order/admin/composables/orders/desk';

import type { SalesStats } from '../../types/dashboard';

import { Bars, shortYen } from './Bars';

/** Sales per hour in the period beside the compared period. */
export function SalesByHour({
    hours,
    vsName,
}: {
    hours: SalesStats['hours'];
    vsName: string;
}) {
    return (
        <section className="card hours">
            <h2>Sales by hour</h2>
            <Bars
                rows={hours.map((hour) => ({
                    label: String(hour.hour),
                    long: `${hour.hour}:00`,
                    v: [hour.current, hour.previous],
                }))}
                series={[
                    { name: 'This period', c: 's1' },
                    { name: vsName, c: 's0' },
                ]}
                fmt={yen}
                axis={shortYen}
                label="Sales by hour"
            />
        </section>
    );
}
