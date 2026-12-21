import { Head } from '@inertiajs/react';
import type React from 'react';
import { useMemo, useState } from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';
import reports from '@/routes/admin/reports';

import { ReportGrid } from '../../components/ReportGrid';
import type { ReportSort } from '../../components/ReportGrid';
import { ReportPrintDialog } from '../../components/ReportPrintDialog';
import type { ReportPrint } from '../../components/ReportPrintDialog';
import { ReportToolbar } from '../../components/ReportToolbar';
import {
    csvName,
    dayLabel,
    downloadCsv,
    periodText,
    reportTable,
    yen,
} from '../../composables/reports';
import type { ReportColumn } from '../../composables/reports';
import type { DailySalesRow, ReportFilters } from '../../types/reports';

interface Props {
    rows: DailySalesRow[];
    filters: ReportFilters;
}

const MONEY: Array<[keyof DailySalesRow, string]> = [
    ['restaurant', 'Restaurant'],
    ['uber', 'Uber'],
    ['cash', 'Cash'],
    ['card', 'Card'],
    ['paypay', 'PayPay'],
];

const COLUMNS: ReportColumn<DailySalesRow>[] = [
    {
        key: 'day',
        label: 'Date',
        main: true,
        sort: (row) => row.day,
        cell: (row) => <b>{dayLabel(row.day)}</b>,
        raw: (row) => row.day,
        text: (row) => dayLabel(row.day),
    },
    {
        key: 'orders',
        label: 'Orders',
        num: true,
        sort: (row) => row.orders,
        cell: (row) => row.orders,
        raw: (row) => row.orders,
        text: (row) => String(row.orders),
    },
    ...MONEY.map(
        ([key, label]): ReportColumn<DailySalesRow> => ({
            key,
            label,
            num: true,
            sort: (row) => Number(row[key]),
            cell: (row) =>
                row[key] ? yen(row[key]) : <span className="nil">–</span>,
            raw: (row) => Number(row[key]),
            text: (row) => (row[key] ? yen(row[key]) : '–'),
        }),
    ),
    {
        key: 'total',
        label: 'Total',
        num: true,
        sort: (row) => row.total,
        cell: (row) => <b>{yen(row.total)}</b>,
        raw: (row) => row.total,
        text: (row) => yen(row.total),
    },
];

/** Sales per day: orders, restaurant and Uber, and the amount per payment method. */
export default function DailySalesReport({ rows, filters }: Props) {
    const [sort, setSort] = useState<ReportSort>({
        key: 'day',
        direction: 'desc',
    });
    const [printing, setPrinting] = useState<ReportPrint | null>(null);

    const sum = useMemo(
        () =>
            rows.reduce(
                (s, row) => ({
                    orders: s.orders + row.orders,
                    total: s.total + row.total,
                }),
                { orders: 0, total: 0 },
            ),
        [rows],
    );

    return (
        <>
            <Head title="Daily sales" />
            <div className="od transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <ReportToolbar
                    url={reports.dailySales.url()}
                    filters={filters}
                    hasRows={rows.length > 0}
                    onCsv={() =>
                        downloadCsv(
                            reportTable(COLUMNS, rows),
                            csvName('daily-sales', filters),
                        )
                    }
                    onPrint={() =>
                        setPrinting({
                            title: 'Daily sales',
                            sub: periodText(filters),
                            table: reportTable(COLUMNS, rows),
                            total: sum.total,
                        })
                    }
                />

                <dl className="card tot">
                    <div className="t">
                        <dt>Total</dt>
                        <dd>{yen(sum.total)}</dd>
                    </div>
                    <div>
                        <dt>Orders</dt>
                        <dd>{sum.orders.toLocaleString('en-US')}</dd>
                    </div>
                    <div>
                        <dt>Average a day</dt>
                        <dd>
                            {yen(rows.length ? sum.total / rows.length : 0)}
                        </dd>
                    </div>
                    <div className="pt">
                        <dt>Period</dt>
                        <dd>{periodText(filters)}</dd>
                    </div>
                </dl>

                <ReportGrid
                    rows={rows}
                    columns={COLUMNS}
                    sort={sort}
                    onSort={setSort}
                    rowKey={(row) => row.day}
                    unit={['day', 'days']}
                    empty="No sales in this period"
                />
            </div>

            <ReportPrintDialog
                report={printing}
                onClose={() => setPrinting(null)}
            />
        </>
    );
}

DailySalesReport.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
