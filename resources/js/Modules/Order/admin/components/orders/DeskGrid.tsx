import { router } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useRef, useState, useSyncExternalStore } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';

import type { Order } from '../../types/orders/order';

/** One grid column: its header, optional server sort key and cell. */
export interface DeskColumn {
    key: string;
    label: string;
    sort?: string;
    num?: boolean;
    /** The row's main cell: on phones it heads the card. */
    main?: boolean;
    cell: (order: Order) => React.ReactNode;
}

export interface ListPage {
    data: Order[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface ListFilters {
    search?: string | null;
    period?: string | null;
    from?: string | null;
    to?: string | null;
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
}

type Query = Record<string, unknown>;

/**
 * Reloads a list page with its current query changed: the filters stay, empty values
 * drop out, and the list keeps its scroll and open panel.
 */
export function useListVisit(url: string, current: Query) {
    return (patch: Query) => {
        const query: Query = { ...current, ...patch };

        Object.keys(query).forEach((key) => {
            if (
                query[key] === undefined ||
                query[key] === null ||
                query[key] === ''
            ) {
                delete query[key];
            }
        });

        router.get(url, query as Record<string, string>, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };
}

/** The query a list keeps between visits: search, period, sort and rows per page. */
export const listQuery = (filters: ListFilters, perPage: number): Query => ({
    search: filters.search || undefined,
    period: filters.period ?? undefined,
    from: filters.period === 'custom' ? filters.from : undefined,
    to: filters.period === 'custom' ? filters.to : undefined,
    sort_by: filters.sort_by,
    sort_direction: filters.sort_direction,
    per_page: perPage !== 20 ? perPage : undefined,
});

export const PERIODS: Array<[string, string]> = [
    ['today', 'Today'],
    ['yesterday', 'Yesterday'],
    ['7', 'Last 7 days'],
    ['15', 'Last 15 days'],
    ['month', 'This month'],
    ['90', 'Last 3 months'],
    ['180', 'Last 6 months'],
    ['year', 'This year'],
    ['custom', 'Choose dates'],
];

const NOW_STEP = 30000;

const subscribeNow = (tick: () => void) => {
    const timer = window.setInterval(tick, NOW_STEP);

    return () => window.clearInterval(timer);
};

/**
 * The time now, to the half minute, kept fresh while the page is open (for "minutes ago" and
 * clocks). It is null on the server and while the page hydrates, because the server's clock and
 * time zone are not the browser's.
 */
export function useNow(): number | null {
    return useSyncExternalStore(
        subscribeNow,
        () => Math.floor(Date.now() / NOW_STEP) * NOW_STEP,
        () => null,
    );
}

/** The period picker, with from and to dates when "Choose dates" is picked. */
export function PeriodFilter({
    filters,
    onVisit,
}: {
    filters: ListFilters;
    onVisit: (patch: Query) => void;
}) {
    return (
        <div className="period">
            <select
                aria-label="Period"
                value={filters.period ?? '7'}
                onChange={(e) =>
                    onVisit({ period: e.target.value, page: undefined })
                }
            >
                {PERIODS.map(([value, label]) => (
                    <option key={value} value={value}>
                        {label}
                    </option>
                ))}
            </select>
            {filters.period === 'custom' ? (
                <>
                    <input
                        type="date"
                        aria-label="From"
                        value={filters.from ?? ''}
                        onChange={(e) =>
                            onVisit({ from: e.target.value, page: undefined })
                        }
                    />
                    <input
                        type="date"
                        aria-label="To"
                        value={filters.to ?? ''}
                        onChange={(e) =>
                            onVisit({ to: e.target.value, page: undefined })
                        }
                    />
                </>
            ) : null}
        </div>
    );
}

/** The search box above a grid; it searches once typing pauses. */
export function SearchBox({
    initial,
    placeholder,
    onSearch,
}: {
    initial?: string | null;
    placeholder: string;
    onSearch: (value: string) => void;
}) {
    const [value, setValue] = useState(initial ?? '');
    const timer = useRef<number | undefined>(undefined);

    const change = (next: string) => {
        setValue(next);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => onSearch(next), 300);
    };

    return (
        <div className="gtools">
            <div className="find">
                <NavIcon name="search" className="ic" />
                <input
                    type="search"
                    placeholder={placeholder}
                    aria-label={placeholder}
                    value={value}
                    onChange={(e) => change(e.target.value)}
                />
                {value ? (
                    <button
                        type="button"
                        className="iconbtn"
                        aria-label="Clear search"
                        onClick={() => change('')}
                    >
                        <NavIcon name="close" className="ic" />
                    </button>
                ) : null}
            </div>
        </div>
    );
}

/** The order grid: sortable headers, rows that open the details panel, optional row actions. */
export function DeskTable({
    rows,
    columns,
    filters,
    onVisit,
    onOpen,
    actions,
}: {
    rows: Order[];
    columns: DeskColumn[];
    filters: ListFilters;
    onVisit: (patch: Query) => void;
    onOpen: (order: Order) => void;
    actions?: (order: Order) => React.ReactNode;
}) {
    const sortBy = (key: string) =>
        onVisit({
            sort_by: key,
            sort_direction:
                filters.sort_by === key && filters.sort_direction === 'asc'
                    ? 'desc'
                    : 'asc',
            page: undefined,
        });

    return (
        <div className="twrap">
            <table>
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                className={clsx(
                                    `k-${column.key}`,
                                    column.num && 'num',
                                )}
                            >
                                {column.sort ? (
                                    <button
                                        type="button"
                                        onClick={() => sortBy(column.sort!)}
                                    >
                                        {column.label}
                                        {filters.sort_by === column.sort ? (
                                            <NavIcon
                                                name={
                                                    filters.sort_direction ===
                                                    'asc'
                                                        ? 'up'
                                                        : 'down'
                                                }
                                                className="ic"
                                            />
                                        ) : null}
                                    </button>
                                ) : (
                                    column.label
                                )}
                            </th>
                        ))}
                        {actions ? (
                            <th>
                                <span className="sr-only">Actions</span>
                            </th>
                        ) : null}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((order) => (
                        <tr
                            key={order.id}
                            className="click"
                            onClick={() => onOpen(order)}
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    data-l={column.label}
                                    className={clsx(
                                        `k-${column.key}`,
                                        column.main && 'main',
                                        column.num && 'num',
                                    )}
                                >
                                    {column.cell(order)}
                                </td>
                            ))}
                            {actions ? (
                                <td
                                    className="acts"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {actions(order)}
                                </td>
                            ) : null}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** "N orders · Rows [20]" and the page arrows. */
export function Pager({
    page,
    onVisit,
    unit = ['order', 'orders'],
}: {
    page: ListPage;
    onVisit: (patch: Query) => void;
    unit?: [string, string];
}) {
    if (page.total === 0) {
        return null;
    }

    return (
        <div className="pager">
            <span>
                {page.total} {page.total === 1 ? unit[0] : unit[1]}
            </span>
            <label>
                Rows
                <select
                    value={page.per_page}
                    onChange={(e) =>
                        onVisit({
                            per_page: Number(e.target.value),
                            page: undefined,
                        })
                    }
                >
                    {[20, 50, 100].map((size) => (
                        <option key={size} value={size}>
                            {size}
                        </option>
                    ))}
                </select>
            </label>
            {page.last_page > 1 ? (
                <span className="pgs">
                    <button
                        type="button"
                        className="iconbtn"
                        aria-label="Previous page"
                        disabled={page.current_page <= 1}
                        onClick={() => onVisit({ page: page.current_page - 1 })}
                    >
                        <NavIcon name="back" className="ic" />
                    </button>
                    {page.current_page} / {page.last_page}
                    <button
                        type="button"
                        className="iconbtn flip"
                        aria-label="Next page"
                        disabled={page.current_page >= page.last_page}
                        onClick={() => onVisit({ page: page.current_page + 1 })}
                    >
                        <NavIcon name="back" className="ic" />
                    </button>
                </span>
            ) : null}
        </div>
    );
}

/** The empty state inside a grid. */
export function EmptyGrid({ title, text }: { title: string; text: string }) {
    return (
        <div className="none">
            <b>{title}</b>
            <span>{text}</span>
        </div>
    );
}
