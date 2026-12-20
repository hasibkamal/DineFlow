import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/roles';

import { RoleFields } from '../../components/roles/RoleForm';
import type { TypeOption } from '../../types/roles/role-form';

export default function AdminRolesCreate({ types }: { types: TypeOption[] }) {
    return (
        <FormPage title="Add role" back={{ href: index.url(), label: 'Roles' }}>
            <RoleFields types={types} />
        </FormPage>
    );
}

AdminRolesCreate.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
