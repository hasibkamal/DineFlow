import { fDate, yen } from '@/Modules/Order/admin/composables/orders/desk';

import type { ReportFilters } from '../types/reports';

const MON = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

/** 22 Dec 2026, from a Y-m-d date (read as a local day, never shifted by the time zone). */
export const dayLabel = (day: string | null | undefined): string => {
    const match = day ? /^(\d{4})-(\d{2})-(\d{2})/.exec(day) : null;

    return match
        ? `${Number(match[3])} ${MON[Number(match[2]) - 1]} ${match[1]}`
        : fDate(day);
};

/** "22 Dec 2026", or "1 Dec 2026 to 22 Dec 2026". */
export const periodText = (filters: ReportFilters): string => {
    if (!filters.from && !filters.to) {
        return 'All dates';
    }

    if (filters.from === filters.to) {
        return dayLabel(filters.from);
    }

    return `${filters.from ? dayLabel(filters.from) : '…'} to ${filters.to ? dayLabel(filters.to) : '…'}`;
};

/** A column of a report: how it shows on screen, sorts, and goes into the download and print. */
export interface ReportColumn<Row> {
    key: string;
    label: string;
    num?: boolean;
    main?: boolean;
    /** The sort value; columns without one do not sort. */
    sort?: (row: Row) => number | string;
    cell: (row: Row) => React.ReactNode;
    /** The value in the CSV file (raw numbers and Y-m-d dates). */
    raw?: (row: Row) => number | string;
    /** The text on the printed report. */
    text?: (row: Row) => string;
    /** Screen only (the share bar). */
    screenOnly?: boolean;
}

export interface ReportTable {
    head: string[];
    num: boolean[];
    raw: Array<Array<number | string>>;
    text: string[][];
}

/** The rows of a report as a table for the CSV file and the printed report. */
export function reportTable<Row>(
    columns: ReportColumn<Row>[],
    rows: Row[],
): ReportTable {
    const kept = columns.filter((column) => !column.screenOnly);

    return {
        head: kept.map((column) => column.label),
        num: kept.map((column) => Boolean(column.num)),
        raw: rows.map((row) =>
            kept.map((column) => column.raw?.(row) ?? column.text?.(row) ?? ''),
        ),
        text: rows.map((row) =>
            kept.map(
                (column) =>
                    column.text?.(row) ?? String(column.raw?.(row) ?? ''),
            ),
        ),
    };
}

/**
 * Download the table as a CSV file Excel opens: UTF-8 with a byte order mark, quoted text,
 * and a leading quote on text that would otherwise run as a formula.
 */
export function downloadCsv(table: ReportTable, fileName: string): void {
    const quote = (value: string) =>
        `"${value.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const lines = [table.head, ...table.raw].map((row) =>
        row
            .map((value) =>
                typeof value === 'number' ? String(value) : quote(value),
            )
            .join(','),
    );
    const link = document.createElement('a');

    link.href = URL.createObjectURL(
        new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv' }),
    );
    link.download = fileName;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** report_2026-12-01_2026-12-22.csv */
export const csvName = (report: string, filters: ReportFilters): string =>
    `${report}_${filters.from ?? 'start'}_${filters.to ?? 'today'}.csv`;

export { yen };
