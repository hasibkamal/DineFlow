import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/users';

import { UserForm } from '../../components/users/UserForm';
import type { UserProfile } from '../../types/users/user-profile';

export default function AdminUsersEdit({ user }: { user: UserProfile }) {
    return (
        <FormPage
            title="Edit user"
            back={{ href: index.url(), label: 'Users' }}
        >
            <UserForm user={user} />
        </FormPage>
    );
}

AdminUsersEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
