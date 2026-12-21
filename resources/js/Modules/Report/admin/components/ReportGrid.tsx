import clsx from 'clsx';
import { useMemo, useState } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import {
    EmptyGrid,
    SearchBox,
} from '@/Modules/Order/admin/components/orders/DeskGrid';

import type { ReportColumn } from '../composables/reports';

export type ReportSort = { key: string; direction: 'asc' | 'desc' };

/**
 * A report grid: the page already has every row of the period, so it searches, sorts and
 * pages them here without asking the server again.
 */
export function ReportGrid<Row>({
    rows,
    columns,
    sort,
    onSort,
    rowKey,
    search,
    unit,
    empty,
}: {
    rows: Row[];
    columns: ReportColumn<Row>[];
    sort: ReportSort;
    onSort: (sort: ReportSort) => void;
    rowKey: (row: Row, index: number) => string;
    /** The search box: its placeholder and what each row is found by. */
    search?: { placeholder: string; text: (row: Row) => string };
    unit: [string, string];
    empty: string;
}) {
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(20);

    const found = useMemo(() => {
        const needle = query.trim().toLowerCase();
        const column = columns.find((c) => c.key === sort.key);
        const list = needle
            ? rows.filter((row) =>
                  search?.text(row).toLowerCase().includes(needle),
              )
            : [...rows];

        if (column?.sort) {
            const value = column.sort;
            const sign = sort.direction === 'asc' ? 1 : -1;

            list.sort((a, b) => {
                const x = value(a);
                const y = value(b);

                return (x < y ? -1 : x > y ? 1 : 0) * sign;
            });
        }

        return list;
    }, [rows, columns, sort, query, search]);

    const lastPage = Math.max(1, Math.ceil(found.length / perPage));
    const current = Math.min(page, lastPage);
    const shown = found.slice((current - 1) * perPage, current * perPage);

    const sortBy = (key: string) => {
        onSort({
            key,
            direction:
                sort.key === key && sort.direction === 'desc' ? 'asc' : 'desc',
        });
        setPage(1);
    };

    return (
        <div className="gridbox">
            {search ? (
                <SearchBox
                    placeholder={search.placeholder}
                    onSearch={(value) => {
                        setQuery(value);
                        setPage(1);
                    }}
                />
            ) : null}
            {shown.length === 0 ? (
                <EmptyGrid
                    title={query ? 'No items found' : empty}
                    text={
                        query
                            ? 'Try another name.'
                            : 'Try another period or filter.'
                    }
                />
            ) : (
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
                                                onClick={() =>
                                                    sortBy(column.key)
                                                }
                                            >
                                                {column.label}
                                                {sort.key === column.key ? (
                                                    <NavIcon
                                                        name={
                                                            sort.direction ===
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
                            </tr>
                        </thead>
                        <tbody>
                            {shown.map((row, index) => (
                                <tr key={rowKey(row, index)}>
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
                                            {column.cell(row)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {found.length > 0 ? (
                <div className="pager">
                    <span>
                        {found.length} {found.length === 1 ? unit[0] : unit[1]}
                    </span>
                    <label>
                        Rows
                        <select
                            value={perPage}
                            onChange={(e) => {
                                setPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                        >
                            {[20, 50, 100].map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                    </label>
                    {lastPage > 1 ? (
                        <span className="pgs">
                            <button
                                type="button"
                                className="iconbtn"
                                aria-label="Previous page"
                                disabled={current <= 1}
                                onClick={() => setPage(current - 1)}
                            >
                                <NavIcon name="back" className="ic" />
                            </button>
                            {current} / {lastPage}
                            <button
                                type="button"
                                className="iconbtn flip"
                                aria-label="Next page"
                                disabled={current >= lastPage}
                                onClick={() => setPage(current + 1)}
                            >
                                <NavIcon name="back" className="ic" />
                            </button>
                        </span>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}
