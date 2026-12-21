import type React from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';
import reports from '@/routes/admin/reports';

import { ItemReport } from '../../components/ItemReport';
import type { ItemReportProps } from '../../components/ItemReport';

/** Items sold over the period, with each item's category and share of sales. */
export default function ItemSummaryReport(props: ItemReportProps) {
    return (
        <ItemReport
            {...props}
            url={reports.itemSummary.url()}
            title="Item summary"
            report="item-summary"
            daily={false}
        />
    );
}

ItemSummaryReport.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
