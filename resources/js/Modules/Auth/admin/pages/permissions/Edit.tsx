import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/permissions';

import { PermissionFields } from '../../components/permissions/PermissionForm';
import type { Permission } from '../../types/permissions/permission';
import type { GuardOption } from '../../types/permissions/permission-form';

export default function AdminPermissionsEdit({
    permission,
    guards,
}: {
    permission: Permission;
    guards: GuardOption[];
}) {
    return (
        <FormPage
            title="Edit permission"
            back={{ href: index.url(), label: 'Permissions' }}
        >
            <PermissionFields permission={permission} guards={guards} />
        </FormPage>
    );
}

AdminPermissionsEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
