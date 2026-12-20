import { Head } from '@inertiajs/react';

import React, { useState } from 'react';

import { PaginationSection } from '@/Core/Admin/components';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { columns } from '../../components/permissions/columns';
import { PermissionEditForm } from '../../components/permissions/PermissionForm';
import { PermissionTable } from '../../components/permissions/PermissionTable';
import { usePermissionsTable } from '../../composables/permissions/usePermissionsTable';
import type {
    Permission,
    PermissionFilters,
    PermissionPaginated,
} from '../../types/permissions/permission';
import type { GuardOption } from '../../types/permissions/permission-form';

interface Props {
    permissions: PermissionPaginated;
    filters?: PermissionFilters;
    guards: GuardOption[];
}

export default function AdminPermissionsIndex({
    permissions,
    filters,
    guards,
}: Props) {
    const [editingPermission, setEditingPermission] =
        useState<Permission | null>(null);
    const { table, rows, setSearch, goToPage, setPerPage, toggleSort } =
        usePermissionsTable({
            permissions,
            filters,
            columns,
            onEdit: (row) => setEditingPermission(row.original),
        });

    return (
        <>
            <Head title="Permissions" />
            <div className="space-y-6 pb-5">
                <div className="flex h-full w-full flex-col">
                    <PermissionTable
                        table={table}
                        rows={rows}
                        filters={filters}
                        onToggleSort={toggleSort}
                        onSearch={setSearch}
                        defaultSearch={filters?.search}
                        guards={guards}
                    >
                        {rows.length > 0 && (
                            <div className="px-4 pb-4 sm:px-5 sm:pt-4">
                                <PaginationSection
                                    meta={{
                                        current_page: permissions.current_page,
                                        last_page: permissions.last_page,
                                        per_page: permissions.per_page,
                                        total: permissions.total,
                                        from: permissions.from,
                                        to: permissions.to,
                                    }}
                                    onPageChange={goToPage}
                                    onPerPageChange={setPerPage}
                                />
                            </div>
                        )}

                        {rows.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-gray-600">
                                    No permissions found
                                </p>
                            </div>
                        )}
                    </PermissionTable>
                </div>
            </div>

            <PermissionEditForm
                permission={editingPermission}
                guards={guards}
                onClose={() => setEditingPermission(null)}
            />
        </>
    );
}

AdminPermissionsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
