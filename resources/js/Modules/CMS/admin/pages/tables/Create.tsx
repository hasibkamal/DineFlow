import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/cms/tables';

import { TableFields } from '../../components/tables/TableForm';

export default function AdminTablesCreate() {
    return (
        <FormPage
            title="Add table"
            back={{ href: index.url(), label: 'Tables' }}
        >
            <TableFields />
        </FormPage>
    );
}

AdminTablesCreate.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
