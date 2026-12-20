import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/cms/tables';

import { TableFields } from '../../components/tables/TableForm';
import type { DiningTable } from '../../types/tables/table';

export default function AdminTablesEdit({ table }: { table: DiningTable }) {
    return (
        <FormPage
            title="Edit table"
            back={{ href: index.url(), label: 'Tables' }}
        >
            <TableFields table={table} />
        </FormPage>
    );
}

AdminTablesEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
