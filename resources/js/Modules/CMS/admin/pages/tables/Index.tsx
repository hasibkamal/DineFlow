import { Head } from '@inertiajs/react';

import React, { useState } from 'react';

import { PaginationSection } from '@/Core/Admin/components';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { columns } from '../../components/tables/columns';
import { TableForm } from '../../components/tables/TableForm';
import {
    SelectedRowsActions,
    TablesDataTable,
} from '../../components/tables/TablesDataTable';
import { useTablesTable } from '../../composables/tables/useTablesTable';
import type {
    DiningTable,
    DiningTableFilters,
    DiningTablePaginated,
    TableOccupancy,
} from '../../types/tables/table';

interface Props {
    tables: DiningTablePaginated;
    occupancy: Record<string, TableOccupancy>;
    filters?: DiningTableFilters;
}

export default function AdminTablesIndex({
    tables,
    occupancy,
    filters,
}: Props) {
    const [editingDiningTable, setEditingDiningTable] =
        useState<DiningTable | null>(null);
    const { table, rows, setPerPage, goToPage } = useTablesTable({
        tables,
        filters,
        columns,
        onEdit: (row) => setEditingDiningTable(row.original),
    });

    return (
        <>
            <Head title="Tables" />
            <div className="space-y-6 pb-5">
                <div className="flex h-full w-full flex-col">
                    <TablesDataTable
                        table={table}
                        rows={rows}
                        occupancy={occupancy}
                    >
                        {tables.last_page > 1 && (
                            <div className="pt-4">
                                <PaginationSection
                                    meta={{
                                        current_page: tables.current_page,
                                        last_page: tables.last_page,
                                        per_page: tables.per_page,
                                        total: tables.total,
                                        from: tables.from,
                                        to: tables.to,
                                    }}
                                    onPageChange={goToPage}
                                    onPerPageChange={setPerPage}
                                />
                            </div>
                        )}

                        {rows.length === 0 && (
                            <div className="rounded-[14px] border border-[#DADFE5] bg-white py-10 text-center">
                                <p className="text-[#58636F]">No tables yet.</p>
                            </div>
                        )}
                    </TablesDataTable>
                    <SelectedRowsActions table={table} />
                </div>
            </div>

            <TableForm
                mode="edit"
                table={editingDiningTable}
                onClose={() => setEditingDiningTable(null)}
            />
        </>
    );
}

AdminTablesIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
