import type React from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';
import reports from '@/routes/admin/reports';

import { ItemReport } from '../../components/ItemReport';
import type { ItemReportProps } from '../../components/ItemReport';

/** Items sold per day: item, date, price, quantity and total. */
export default function ItemSalesReport(props: ItemReportProps) {
    return (
        <ItemReport
            {...props}
            url={reports.itemSales.url()}
            title="Item wise sales"
            report="item-sales"
            daily
        />
    );
}

ItemSalesReport.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
