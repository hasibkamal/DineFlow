import { Head } from '@inertiajs/react';

import React, { useState } from 'react';

import { PaginationSection } from '@/Core/Admin/components';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { columns } from '../../components/roles/columns';
import { RoleEditForm } from '../../components/roles/RoleForm';
import { RoleTable } from '../../components/roles/RoleTable';
import { useRolesTable } from '../../composables/roles/useRolesTable';
import type { Role, RoleFilters, RolePaginated } from '../../types/roles/role';
import type { TypeOption } from '../../types/roles/role-form';

interface Props {
    roles: RolePaginated;
    filters?: RoleFilters;
    types: TypeOption[];
}

export default function AdminRolesIndex({ roles, filters, types }: Props) {
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const {
        table,
        rows,
        setSearch,
        setType,
        goToPage,
        setPerPage,
        toggleSort,
    } = useRolesTable({
        roles,
        filters,
        columns,
        onEdit: (row) => setEditingRole(row.original),
    });

    return (
        <>
            <Head title="Roles" />
            <div className="space-y-6 pb-5">
                <div className="flex h-full w-full flex-col">
                    <RoleTable
                        table={table}
                        rows={rows}
                        filters={filters}
                        onToggleSort={toggleSort}
                        onSearch={setSearch}
                        defaultSearch={filters?.search}
                        types={types}
                        onTypeChange={setType}
                    >
                        {rows.length > 0 && (
                            <div className="px-4 pb-4 sm:px-5 sm:pt-4">
                                <PaginationSection
                                    meta={{
                                        current_page: roles.current_page,
                                        last_page: roles.last_page,
                                        per_page: roles.per_page,
                                        total: roles.total,
                                        from: roles.from,
                                        to: roles.to,
                                    }}
                                    onPageChange={goToPage}
                                    onPerPageChange={setPerPage}
                                />
                            </div>
                        )}

                        {rows.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-gray-600">No roles found</p>
                            </div>
                        )}
                    </RoleTable>
                </div>
            </div>

            <RoleEditForm
                role={editingRole}
                types={types}
                onClose={() => setEditingRole(null)}
            />
        </>
    );
}

AdminRolesIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
