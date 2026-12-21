import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import {
    csvName,
    dayLabel,
    downloadCsv,
    periodText,
    reportTable,
    yen,
} from '../composables/reports';
import type { ReportColumn } from '../composables/reports';
import type {
    CategoryOption,
    ItemSalesRow,
    ProductOption,
    ReportFilters,
} from '../types/reports';

import { ReportGrid } from './ReportGrid';
import type { ReportSort } from './ReportGrid';
import { ReportPrintDialog } from './ReportPrintDialog';
import type { ReportPrint } from './ReportPrintDialog';
import { ReportToolbar } from './ReportToolbar';

export interface ItemReportProps {
    rows: ItemSalesRow[];
    filters: ReportFilters;
    categories: CategoryOption[];
    products: ProductOption[];
}

const itemName = (row: ItemSalesRow) => row.name;

/**
 * Item wise sales (`daily`: one row per item, price and day) and the item summary (one row per
 * item and price over the period, with its share of sales).
 */
export function ItemReport({
    rows,
    filters,
    categories,
    products,
    url,
    title,
    report,
    daily,
}: ItemReportProps & {
    url: string;
    title: string;
    report: string;
    daily: boolean;
}) {
    const [sort, setSort] = useState<ReportSort>({
        key: daily ? 'day' : 'total',
        direction: 'desc',
    });
    const [printing, setPrinting] = useState<ReportPrint | null>(null);

    const sum = useMemo(
        () =>
            rows.reduce(
                (s, row) => ({
                    quantity: s.quantity + row.quantity,
                    total: s.total + row.total,
                }),
                { quantity: 0, total: 0 },
            ),
        [rows],
    );

    const columns = useMemo((): ReportColumn<ItemSalesRow>[] => {
        const share = (row: ItemSalesRow) =>
            sum.total ? (row.total / sum.total) * 100 : 0;

        return [
            {
                key: 'name',
                label: 'Item',
                main: true,
                sort: itemName,
                cell: (row) => <b>{row.name}</b>,
                text: itemName,
            },
            ...(daily
                ? [
                      {
                          key: 'day',
                          label: 'Date',
                          sort: (row: ItemSalesRow) => row.day ?? '',
                          cell: (row: ItemSalesRow) => dayLabel(row.day),
                          raw: (row: ItemSalesRow) => row.day ?? '',
                          text: (row: ItemSalesRow) => dayLabel(row.day),
                      },
                  ]
                : [
                      {
                          key: 'category',
                          label: 'Category',
                          sort: (row: ItemSalesRow) => row.category,
                          cell: (row: ItemSalesRow) => row.category,
                          text: (row: ItemSalesRow) => row.category,
                      },
                  ]),
            {
                key: 'price',
                label: 'Price',
                num: true,
                sort: (row) => row.price,
                cell: (row) => yen(row.price),
                raw: (row) => row.price,
                text: (row) => yen(row.price),
            },
            {
                key: 'quantity',
                label: 'Quantity',
                num: true,
                sort: (row) => row.quantity,
                cell: (row) => row.quantity,
                raw: (row) => row.quantity,
                text: (row) => String(row.quantity),
            },
            ...(daily
                ? []
                : [
                      {
                          key: 'share',
                          label: 'Share of sales',
                          num: true,
                          screenOnly: true,
                          sort: (row: ItemSalesRow) => row.total,
                          cell: (row: ItemSalesRow) => (
                              <span className="shr">
                                  <i>
                                      <u
                                          style={{
                                              width: `${Math.min(100, share(row) * 4)}%`,
                                          }}
                                      />
                                  </i>
                                  {share(row).toFixed(1)}%
                              </span>
                          ),
                      },
                  ]),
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
    }, [daily, sum.total]);

    /** Largest sales first in the download and on paper, as the design does. */
    const table = () =>
        reportTable(
            columns,
            [...rows].sort((a, b) => b.total - a.total),
        );

    return (
        <>
            <Head title={title} />
            <div className="od transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <ReportToolbar
                    url={url}
                    filters={filters}
                    categories={categories}
                    products={products}
                    hasRows={rows.length > 0}
                    onCsv={() => downloadCsv(table(), csvName(report, filters))}
                    onPrint={() =>
                        setPrinting({
                            title,
                            sub: periodText(filters),
                            table: table(),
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
                        <dt>Items sold</dt>
                        <dd>{sum.quantity.toLocaleString('en-US')}</dd>
                    </div>
                    <div className="pt">
                        <dt>Period</dt>
                        <dd>{periodText(filters)}</dd>
                    </div>
                </dl>

                <ReportGrid
                    rows={rows}
                    columns={columns}
                    sort={sort}
                    onSort={setSort}
                    rowKey={(row) =>
                        `${row.product_id ?? 'x'}-${row.price}-${row.day ?? ''}`
                    }
                    search={{
                        placeholder: 'Search items',
                        text: (row) => `${row.name} ${row.name_ja ?? ''}`,
                    }}
                    unit={['row', 'rows']}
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
