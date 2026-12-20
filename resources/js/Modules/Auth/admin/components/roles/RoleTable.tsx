import { MagnifyingGlassIcon, TagIcon } from '@heroicons/react/24/outline';
import type {
    Row,
    SortDirection,
    Table as TableType,
} from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { useState } from 'react';

import {
    Badge,
    Button,
    Card,
    Input,
    ResponsiveFilter,
    TBody,
    Table,
    TableSortIcon,
    Td,
    Th,
    THead,
    Tr,
} from '@/Core/Admin/components';

import type { Role, RoleFilters } from '../../types/roles/role';
import type { TypeOption } from '../../types/roles/role-form';
import { RoleCreateForm } from './RoleForm';

const SORTABLE_COLUMNS = new Set(['name', 'type', 'guard_name', 'created_at']);

function TypeFilter({
    value,
    onChange,
    options,
}: {
    value: string | 'all';
    onChange: (value: string | 'all') => void;
    options: TypeOption[];
}) {
    const selected = options.find((option) => option.value === value);

    return (
        <ResponsiveFilter
            buttonContent={
                <>
                    <TagIcon className="size-4" />
                    <span>Type</span>

                    {selected && (
                        <>
                            <div className="h-full w-px bg-gray-300" />
                            <Badge>{selected.label}</Badge>
                        </>
                    )}
                </>
            }
        >
            <div className="sm:w-48">
                <div className="flex flex-col overflow-y-auto py-1">
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => onChange(option.value)}
                            className={clsx(
                                'flex h-9 w-full items-center px-3 text-start text-xs-plus tracking-wide text-gray-800 outline-hidden transition-colors hover:bg-gray-100',
                                value === option.value &&
                                    'bg-gray-100 font-medium',
                            )}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>

                {value !== 'all' && (
                    <Button
                        onClick={() => onChange('all')}
                        className="w-full shrink-0 rounded-none"
                    >
                        Clear Filter
                    </Button>
                )}
            </div>
        </ResponsiveFilter>
    );
}

interface RoleTableProps {
    table: TableType<Role>;
    rows: Row<Role>[];
    filters?: RoleFilters;
    onToggleSort: (columnId: string) => void;
    onSearch: (value: string) => void;
    defaultSearch?: string;
    types: TypeOption[];
    onTypeChange: (type: string | 'all') => void;
    children?: ReactNode;
}

export function RoleTable({
    table,
    rows,
    filters,
    onToggleSort,
    onSearch,
    defaultSearch,
    types,
    onTypeChange,
    children,
}: RoleTableProps) {
    const [search, setSearch] = useState(defaultSearch ?? '');

    return (
        <>
            <div className="table-toolbar">
                <div className="transition-content flex items-center justify-between space-x-4 px-(--margin-x) pt-4">
                    <div className="min-w-0">
                        <h2 className="truncate text-xl font-medium tracking-wide text-gray-800">
                            Roles
                        </h2>
                    </div>
                </div>

                <div className="custom-scrollbar transition-content flex flex-col gap-4 overflow-x-auto px-(--margin-x) pt-4 pb-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex shrink-0 items-center gap-2">
                        <Input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                table.setGlobalFilter(e.target.value);
                                onSearch(e.target.value);
                            }}
                            prefix={<MagnifyingGlassIcon className="size-4" />}
                            classNames={{
                                root: 'shrink-0',
                                input: 'ring-primary-500/50 text-xs focus:ring-3',
                            }}
                            placeholder="Search name..."
                        />

                        <TypeFilter
                            value={filters?.type ?? 'all'}
                            onChange={onTypeChange}
                            options={types}
                        />
                    </div>

                    <RoleCreateForm types={types} />
                </div>
            </div>

            <div className="transition-content flex grow flex-col px-(--margin-x) pt-3">
                <Card className="relative flex grow flex-col">
                    <div className="roles-table-wrapper table-wrapper min-w-full grow overflow-x-auto">
                        <Table
                            hoverable
                            className="roles-table w-full text-left rtl:text-right"
                        >
                            <THead>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <Tr key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => {
                                            const sortable =
                                                SORTABLE_COLUMNS.has(
                                                    header.column.id,
                                                );
                                            const sorted:
                                                | SortDirection
                                                | false =
                                                filters?.sort_by ===
                                                header.column.id
                                                    ? ((filters.sort_direction ??
                                                          'asc') as SortDirection)
                                                    : false;

                                            return (
                                                <Th
                                                    key={header.id}
                                                    className="first:ltr:rounded-tl-lg last:ltr:rounded-tr-lg first:rtl:rounded-tr-lg last:rtl:rounded-tl-lg"
                                                >
                                                    {sortable ? (
                                                        <div
                                                            className="flex cursor-pointer items-center space-x-3 select-none"
                                                            onClick={() =>
                                                                onToggleSort(
                                                                    header
                                                                        .column
                                                                        .id,
                                                                )
                                                            }
                                                        >
                                                            <span className="flex-1">
                                                                {header.isPlaceholder
                                                                    ? null
                                                                    : flexRender(
                                                                          header
                                                                              .column
                                                                              .columnDef
                                                                              .header,
                                                                          header.getContext(),
                                                                      )}
                                                            </span>
                                                            <TableSortIcon
                                                                sorted={sorted}
                                                            />
                                                        </div>
                                                    ) : header.isPlaceholder ? null : (
                                                        flexRender(
                                                            header.column
                                                                .columnDef
                                                                .header,
                                                            header.getContext(),
                                                        )
                                                    )}
                                                </Th>
                                            );
                                        })}
                                    </Tr>
                                ))}
                            </THead>
                            <TBody>
                                {rows.map((row) => (
                                    <Tr
                                        key={row.id}
                                        className="relative border-y border-transparent border-b-gray-200"
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <Td
                                                key={cell.id}
                                                className="relative"
                                            >
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext(),
                                                )}
                                            </Td>
                                        ))}
                                    </Tr>
                                ))}
                            </TBody>
                        </Table>
                    </div>

                    {children}
                </Card>
            </div>
        </>
    );
}
