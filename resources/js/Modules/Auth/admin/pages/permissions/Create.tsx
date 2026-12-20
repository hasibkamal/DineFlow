import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/permissions';

import { PermissionFields } from '../../components/permissions/PermissionForm';
import type { GuardOption } from '../../types/permissions/permission-form';

export default function AdminPermissionsCreate({
    guards,
}: {
    guards: GuardOption[];
}) {
    return (
        <FormPage
            title="Add permission"
            back={{ href: index.url(), label: 'Permissions' }}
        >
            <PermissionFields guards={guards} />
        </FormPage>
    );
}

AdminPermissionsCreate.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
