import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/admin/user-roles';

import { UserRoleFields } from '../../components/user-roles/UserRoleEditForm';
import type { Role, UserWithRoles } from '../../types/user-roles/user';

export default function AdminUserRolesEdit({
    user,
    roles,
}: {
    user: UserWithRoles;
    roles: Role[];
}) {
    return (
        <FormPage
            title={`Roles · ${user.name}`}
            back={{ href: index.url(), label: 'User roles' }}
        >
            <UserRoleFields user={user} roles={roles} />
        </FormPage>
    );
}

AdminUserRolesEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
