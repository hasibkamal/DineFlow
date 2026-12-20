import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index } from '@/routes/users';

import { UserForm } from '../../components/users/UserForm';

export default function AdminUsersCreate() {
    return (
        <FormPage title="Add user" back={{ href: index.url(), label: 'Users' }}>
            <UserForm />
        </FormPage>
    );
}

AdminUsersCreate.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
