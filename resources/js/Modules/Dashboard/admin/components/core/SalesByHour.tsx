import { yen } from '@/Modules/Product/admin/components/menu/format';
import type { SalesStats } from '../../types/dashboard';
import { Card } from './Card';

/** Today's sales per hour beside the same weekday last week. */
export function SalesByHour({ hours }: { hours: SalesStats['hours'] }) {
    const top = Math.max(
        1,
        ...hours.flatMap((hour) => [hour.today, hour.last_week]),
    );
    const legend = (
        <span className="flex gap-3 text-sm text-[#58636F]">
            <span className="flex items-center gap-1.5">
                <i className="size-2.5 rounded-[2px] bg-[#1F5FBF]" />
                Today
            </span>
            <span className="flex items-center gap-1.5">
                <i className="size-2.5 rounded-[2px] bg-[#C5CCD4]" />
                Last week
            </span>
        </span>
    );

    return (
        <Card title="Sales by hour" aside={legend} className="lg:col-span-7">
            <div className="flex h-56 items-end gap-1.5 border-b border-[#DADFE5] pt-2">
                {hours.map((hour) => (
                    <div
                        key={hour.hour}
                        className="flex h-full flex-1 items-end justify-center gap-0.5"
                        title={`${hour.hour}:00 · ${yen(hour.today)} (last week ${yen(hour.last_week)})`}
                    >
                        <span
                            className="w-1/2 max-w-[18px] rounded-t-[3px] bg-[#1F5FBF]"
                            style={{ height: `${(hour.today / top) * 100}%` }}
                        />
                        <span
                            className="w-1/2 max-w-[18px] rounded-t-[3px] bg-[#C5CCD4]"
                            style={{
                                height: `${(hour.last_week / top) * 100}%`,
                            }}
                        />
                    </div>
                ))}
            </div>
            <div className="mt-1.5 flex gap-1.5 text-center text-xs text-[#58636F] tabular-nums">
                {hours.map((hour) => (
                    <span key={hour.hour} className="flex-1">
                        {hour.hour}
                    </span>
                ))}
            </div>
        </Card>
    );
}
