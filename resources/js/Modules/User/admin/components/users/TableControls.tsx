import { Transition } from '@headlessui/react';
import { MagnifyingGlassIcon, PlusIcon } from '@heroicons/react/24/outline';
import { PrinterIcon, TrashIcon } from '@heroicons/react/24/outline';
import type { Table } from '@tanstack/react-table';
import { Fragment, useState } from 'react';

import { Button, GhostSpinner } from '@/Core/Admin/components';
import { usePermission } from '@/Core/Admin/composables/usePermission';

import type { UserProfile } from '../../types/users/user-profile';

interface ToolbarProps {
    table: Table<UserProfile>;
    onSearch: (value: string) => void;
    onAdd: () => void;
    defaultSearch?: string;
}

/** Search and "Add user", above the users list. */
export function Toolbar({
    table,
    onSearch,
    onAdd,
    defaultSearch,
}: ToolbarProps) {
    const [search, setSearch] = useState(defaultSearch ?? '');
    const { can } = usePermission();

    return (
        <div className="mb-3.5 flex flex-wrap items-center gap-3 px-(--margin-x)">
            <label className="relative mr-auto block w-full max-w-[380px]">
                <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-[#58636F]" />
                <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        table.setGlobalFilter(e.target.value);
                        onSearch(e.target.value);
                    }}
                    placeholder="Name, email or phone"
                    aria-label="Search users"
                    className="h-11 w-full rounded-[10px] border border-[#DADFE5] bg-white pr-3 pl-11 text-[16px] placeholder:text-[#8F99A4] focus:border-[#1F5FBF] focus:outline-none"
                />
            </label>

            {can('user.create') && (
                <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-[#1F5FBF] px-4 text-[16px] font-bold text-white hover:bg-[#184C99]"
                >
                    <PlusIcon className="size-5 stroke-2" />
                    Add user
                </button>
            )}
        </div>
    );
}

export function SelectedRowsActions({ table }: { table: Table<UserProfile> }) {
    const [deleteLoading, setDeleteLoading] = useState(false);
    const { can } = usePermission();
    const selectedRows = table.getSelectedRowModel().rows;

    const handleDeleteRows = async () => {
        if (selectedRows.length <= 0) {
            return;
        }

        setDeleteLoading(true);
        await table.options.meta?.deleteRows?.(selectedRows);
        setDeleteLoading(false);
    };

    return (
        <Transition
            as={Fragment}
            show={table.getIsSomeRowsSelected() || table.getIsAllRowsSelected()}
            enter="transition-all duration-200"
            enterFrom="opacity-0 translate-y-4"
            enterTo="opacity-100 translate-y-0"
            leave="transition-all duration-150"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-4"
        >
            <div className="pointer-events-none sticky inset-x-0 bottom-0 z-5 flex items-center justify-end">
                <div className="w-full pt-2">
                    <div className="pointer-events-auto flex items-center justify-between rounded-lg bg-gray-800 px-3 py-2 font-medium text-gray-100 sm:px-4 sm:py-3">
                        <p>
                            <span>{selectedRows.length} Selected</span>
                            <span className="max-sm:hidden">
                                {' '}
                                from {table.getCoreRowModel().rows.length}
                            </span>
                        </p>
                        <div className="flex space-x-1.5">
                            {can('user.delete') && (
                                <Button
                                    onClick={handleDeleteRows}
                                    className="w-7 gap-1.5 rounded-full px-3 py-1.5 text-xs-plus sm:w-auto sm:rounded-sm"
                                    color="error"
                                    disabled={
                                        deleteLoading ||
                                        selectedRows.length <= 0
                                    }
                                >
                                    {deleteLoading ? (
                                        <div className="flex size-4 items-center justify-center">
                                            <GhostSpinner
                                                className="size-3.5 shrink-0 border-2"
                                                variant="soft"
                                            />
                                        </div>
                                    ) : (
                                        <TrashIcon className="size-4 shrink-0" />
                                    )}
                                    <span className="max-sm:hidden">
                                        Delete
                                    </span>
                                </Button>
                            )}
                            <Button
                                className="w-7 gap-1.5 rounded-full px-3 py-1.5 text-xs-plus sm:w-auto sm:rounded-sm"
                                onClick={() => window.print()}
                            >
                                <PrinterIcon className="size-4 shrink-0" />
                                <span className="max-sm:hidden">Print</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    );
}
