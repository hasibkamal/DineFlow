import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { DeskDialog } from '@/Modules/Order/admin/components/orders/DeskDialogs';
import { useReceiptSettings } from '@/Modules/Order/admin/components/orders/Ticket';

import { yen } from '../composables/reports';
import type { ReportTable } from '../composables/reports';

export interface ReportPrint {
    title: string;
    sub: string;
    table: ReportTable;
    total: number;
}

/**
 * The report on paper: the browser prints it, and "Save as PDF" as the printer keeps a PDF.
 */
export function ReportPrintDialog({
    report,
    onClose,
}: {
    report: ReportPrint | null;
    onClose: () => void;
}) {
    const settings = useReceiptSettings();

    return (
        <DeskDialog
            open={report !== null}
            onClose={onClose}
            title="Print report"
            sub="To keep a PDF, choose “Save as PDF” as the printer"
            className="d-report"
        >
            {report ? (
                <>
                    <div className="slot">
                        <div className="paper od-print-root">
                            <h1>{settings.restaurant_name}</h1>
                            <h2>{report.title}</h2>
                            <p>{report.sub}</p>
                            <table>
                                <thead>
                                    <tr>
                                        {report.table.head.map((head, i) => (
                                            <th
                                                key={head}
                                                className={
                                                    report.table.num[i]
                                                        ? 'num'
                                                        : undefined
                                                }
                                            >
                                                {head}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.table.text.map((row, r) => (
                                        <tr key={r}>
                                            {row.map((cell, c) => (
                                                <td
                                                    key={c}
                                                    className={
                                                        report.table.num[c]
                                                            ? 'num'
                                                            : undefined
                                                    }
                                                >
                                                    {cell}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <p className="pt">Total {yen(report.total)}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="btn go wide"
                        onClick={() => window.print()}
                    >
                        <NavIcon name="printer" className="ic" />
                        Print
                    </button>
                </>
            ) : null}
        </DeskDialog>
    );
}
