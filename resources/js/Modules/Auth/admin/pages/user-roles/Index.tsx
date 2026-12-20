import { Head } from '@inertiajs/react';

import React, { useState } from 'react';

import { PaginationSection } from '@/Core/Admin/components';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { columns } from '../../components/user-roles/columns';
import { UserRoleEditForm } from '../../components/user-roles/UserRoleEditForm';
import { UserRoleTable } from '../../components/user-roles/UserRoleTable';
import { useUserRolesTable } from '../../composables/user-roles/useUserRolesTable';
import type {
    Role,
    UserRoleFilters,
    UserWithRoles,
    UserWithRolesPaginated,
} from '../../types/user-roles/user';

interface Props {
    users: UserWithRolesPaginated;
    filters?: UserRoleFilters;
    roles: Role[];
}

export default function AdminUserRolesIndex({ users, filters, roles }: Props) {
    const [editingUser, setEditingUser] = useState<UserWithRoles | null>(null);
    const { table, rows, setSearch, goToPage, setPerPage, toggleSort } =
        useUserRolesTable({
            users,
            filters,
            columns,
            onEdit: (row) => setEditingUser(row.original),
        });

    return (
        <>
            <Head title="User Roles" />
            <div className="space-y-6 pb-5">
                <div className="flex h-full w-full flex-col">
                    <UserRoleTable
                        table={table}
                        rows={rows}
                        filters={filters}
                        onToggleSort={toggleSort}
                        onSearch={setSearch}
                        defaultSearch={filters?.search}
                    >
                        {rows.length > 0 && (
                            <div className="px-4 pb-4 sm:px-5 sm:pt-4">
                                <PaginationSection
                                    meta={{
                                        current_page: users.current_page,
                                        last_page: users.last_page,
                                        per_page: users.per_page,
                                        total: users.total,
                                        from: users.from,
                                        to: users.to,
                                    }}
                                    onPageChange={goToPage}
                                    onPerPageChange={setPerPage}
                                />
                            </div>
                        )}

                        {rows.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-gray-600">No users found</p>
                            </div>
                        )}
                    </UserRoleTable>
                </div>
            </div>

            <UserRoleEditForm
                user={editingUser}
                roles={roles}
                onClose={() => setEditingUser(null)}
            />
        </>
    );
}

AdminUserRolesIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
