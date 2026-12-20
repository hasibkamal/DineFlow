import { clsx } from 'clsx';
import type { SalesStats } from '../../types/dashboard';
import { Card } from './Card';

const minutesSince = (iso: string): number =>
    Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));

const legend = (
    <span className="flex gap-3 text-sm text-[#58636F]">
        <span className="flex items-center gap-1.5">
            <i className="size-3 rounded-[3px] bg-[#1E8A4C]" />
            Empty
        </span>
        <span className="flex items-center gap-1.5">
            <i className="size-3 rounded-[3px] bg-[#C8372D]" />
            Occupied
        </span>
    </span>
);

/** Every active table: green when empty, red with minutes seated when occupied. */
export function TablesNow({ tables }: { tables: SalesStats['tables'] }) {
    return (
        <Card title="Tables now" aside={legend} className="lg:col-span-4">
            {tables.length === 0 ? (
                <p className="text-[#58636F]">No tables yet.</p>
            ) : (
                <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4">
                    {tables.map((table) => (
                        <li
                            key={table.number}
                            className={clsx(
                                'grid h-[58px] place-content-center rounded-[10px] text-center text-white',
                                table.since ? 'bg-[#C8372D]' : 'bg-[#1E8A4C]',
                            )}
                        >
                            <b className="text-lg leading-tight font-extrabold">
                                {table.number}
                            </b>
                            {table.since && (
                                <small className="text-xs font-semibold">
                                    {minutesSince(table.since)} min
                                </small>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
