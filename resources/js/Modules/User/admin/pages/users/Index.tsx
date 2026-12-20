import { Head } from '@inertiajs/react';
import React, { useState } from 'react';

import { PaginationSection } from '@/Core/Admin/components';
import { FormDialog } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { columns } from '../../components/users/columns';
import {
    SelectedRowsActions,
    Toolbar,
} from '../../components/users/TableControls';
import { UserForm } from '../../components/users/UserForm';
import { UserList } from '../../components/users/Views';
import { useUsersTable } from '../../composables/users/useUsersTable';
import type {
    UserProfile,
    UserProfileFilters,
    UserProfilePaginated,
} from '../../types/users/user-profile';

interface AdminUsersIndexProps {
    users: UserProfilePaginated;
    filters?: UserProfileFilters;
}

export default function AdminUsersIndex({
    users,
    filters,
}: AdminUsersIndexProps) {
    const { table, rows, setSearch, setPerPage, goToPage } = useUsersTable({
        users,
        filters,
        columns,
    });
    /** The user in the add/edit dialog: 'new' when adding one. */
    const [editing, setEditing] = useState<UserProfile | 'new' | null>(null);

    return (
        <>
            <Head title="Users" />

            <div className="pb-5">
                <Toolbar
                    table={table}
                    onSearch={setSearch}
                    onAdd={() => setEditing('new')}
                    defaultSearch={filters?.search}
                />

                <div className="px-(--margin-x)">
                    <section className="max-w-[860px] rounded-[14px] border border-[#DADFE5] bg-white p-4">
                        {rows.length > 0 ? (
                            <UserList
                                table={table}
                                rows={rows}
                                onEdit={setEditing}
                            />
                        ) : (
                            <p className="py-6 text-center text-[#58636F]">
                                No users found
                            </p>
                        )}
                    </section>

                    {users.last_page > 1 && (
                        <div className="max-w-[860px] pt-4">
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

                    <SelectedRowsActions table={table} />
                </div>
            </div>

            <FormDialog
                open={editing !== null}
                onClose={() => setEditing(null)}
                title={editing === 'new' ? 'Add user' : 'Edit user'}
            >
                {editing !== null && (
                    <UserForm
                        key={editing === 'new' ? 'new' : editing.id}
                        user={editing === 'new' ? undefined : editing}
                        bare
                        onSaved={() => setEditing(null)}
                    />
                )}
            </FormDialog>
        </>
    );
}

AdminUsersIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
