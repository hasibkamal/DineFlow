import { yen } from '@/Modules/Product/admin/components/menu/format';
import type { SalesStats } from '../../types/dashboard';
import { Card } from './Card';

/** Sales for each of the last ten days, with the daily average. */
export function LastDays({ days }: { days: SalesStats['days'] }) {
    const top = Math.max(1, ...days.map((day) => day.total));
    const average =
        days.reduce((sum, day) => sum + day.total, 0) /
        Math.max(1, days.length);

    return (
        <Card
            title="Last 10 days"
            aside={
                <span className="text-sm text-[#58636F]">
                    {yen(average)} a day on average
                </span>
            }
            className="lg:col-span-7"
        >
            <ul className="space-y-1.5">
                {days.map((day) => (
                    <li
                        key={day.date}
                        className="grid grid-cols-[86px_1fr_90px] items-center gap-3 text-sm"
                    >
                        <span className="text-[#58636F]">
                            {new Date(day.date + 'T00:00').toLocaleDateString(
                                'en-GB',
                                {
                                    weekday: 'short',
                                    day: 'numeric',
                                    month: 'short',
                                },
                            )}
                        </span>
                        <span className="h-2.5 rounded bg-[#EEF1F4]">
                            <span
                                className="block h-2.5 rounded bg-[#1F5FBF]"
                                style={{ width: `${(day.total / top) * 100}%` }}
                            />
                        </span>
                        <b className="text-right font-semibold tabular-nums">
                            {yen(day.total)}
                        </b>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
