import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/roles';

import { RoleFields } from '../../components/roles/RoleForm';
import type { Role } from '../../types/roles/role';
import type { TypeOption } from '../../types/roles/role-form';

export default function AdminRolesEdit({
    role,
    types,
}: {
    role: Role;
    types: TypeOption[];
}) {
    return (
        <FormPage
            title="Edit role"
            back={{ href: index.url(), label: 'Roles' }}
        >
            <RoleFields role={role} types={types} />
        </FormPage>
    );
}

AdminRolesEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
