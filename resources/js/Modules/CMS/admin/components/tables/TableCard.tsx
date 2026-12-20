import { Link } from '@inertiajs/react';
import type { Row, Table as TableType } from '@tanstack/react-table';
import { clsx } from 'clsx';
import { useState } from 'react';
import { ConfirmModal } from '@/Core/Admin/components';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { yen } from '@/Modules/Product/admin/components/menu/format';
import { index as ordersIndex } from '@/routes/admin/orders';
import type { DiningTable, TableOccupancy } from '../../types/tables/table';

const TAKEOUT = 'Take Out';

const iconButton =
    'grid size-10 place-items-center rounded-[9px] text-[#3B4550] hover:bg-black/5';

const minutesSince = (iso: string): number =>
    Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));

/**
 * One table in the admin tables grid: green when empty, red with the running
 * order's total and minutes when occupied; edit and delete below.
 */
export function TableCard({
    row,
    table,
    occupancy,
}: {
    row: Row<DiningTable>;
    table: TableType<DiningTable>;
    occupancy?: TableOccupancy;
}) {
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const { can } = usePermission();
    const diningTable = row.original;
    const isTakeout = diningTable.number === TAKEOUT;
    const inactive = diningTable.status === 'inactive';

    const handleDelete = () => {
        setDeleting(true);
        table.options.meta?.deleteRow?.(row, {
            onFinish: () => {
                setDeleting(false);
                setDeleteModalOpen(false);
            },
        });
    };

    return (
        <li
            className={clsx(
                'flex flex-col items-center rounded-[14px] px-3 pt-[18px] pb-2.5 text-center',
                occupancy ? 'bg-[#FCE9E7]' : 'bg-[#E3F4EA]',
                inactive && 'opacity-60',
            )}
        >
            <Link
                href={`/admin/cms/tables/${diningTable.id}`}
                className={clsx(
                    'grid h-[58px] w-[84px] place-items-center rounded-[12px] text-[26px] font-extrabold text-white',
                    occupancy ? 'bg-[#C8372D]' : 'bg-[#1E8A4C]',
                )}
            >
                {isTakeout ? (
                    <NavIcon name="bag" className="size-7" />
                ) : (
                    diningTable.number
                )}
            </Link>
            <b className="mt-2 text-[16px] font-bold text-[#1B222B]">
                {isTakeout ? 'Takeout' : `Table ${diningTable.number}`}
            </b>
            {occupancy ? (
                <Link
                    href={ordersIndex.url({
                        query: { search: diningTable.number },
                    })}
                    className="mt-1 text-[15px] font-bold text-[#C8372D] underline underline-offset-2"
                >
                    {yen(occupancy.amount)}, {minutesSince(occupancy.since)} min
                </Link>
            ) : (
                <span className="mt-1 text-[15px] font-semibold text-[#1E8A4C]">
                    {inactive ? 'Inactive' : 'Empty'}
                </span>
            )}

            <div className="mt-2 flex gap-1">
                {can('cms.table.edit') && (
                    <button
                        type="button"
                        aria-label={`Edit table ${diningTable.number}`}
                        className={iconButton}
                        onClick={() => table.options.meta?.editRow?.(row)}
                    >
                        <NavIcon name="edit" />
                    </button>
                )}
                {can('cms.table.delete') && (
                    <button
                        type="button"
                        aria-label={`Delete table ${diningTable.number}`}
                        className={iconButton}
                        onClick={() => setDeleteModalOpen(true)}
                    >
                        <NavIcon name="trash" />
                    </button>
                )}
            </div>

            <ConfirmModal
                show={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onOk={handleDelete}
                confirmLoading={deleting}
                messages={{
                    pending: {
                        title: 'Delete Table',
                        description: `Are you sure you want to delete table ${diningTable.number}? This action cannot be undone.`,
                    },
                }}
            />
        </li>
    );
}
