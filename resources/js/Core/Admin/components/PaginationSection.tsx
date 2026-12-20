import { useMediaQuery } from '@/Core/Admin/composables/useMediaQuery';
import {
    Pagination,
    PaginationItems,
    PaginationNext,
    PaginationPrevious,
} from './Pagination';
import { Select } from './Select';

export interface ServerPaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface PaginationSectionProps {
    meta: ServerPaginationMeta;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
    perPageOptions?: number[];
}

/** Visual port of tailux's table PaginationSection, driven by server-side (Laravel) pagination meta instead of tanstack-table's client pagination state. */
export function PaginationSection({
    meta,
    onPageChange,
    onPerPageChange,
    perPageOptions = [10, 15, 20, 30, 40, 50, 100],
}: PaginationSectionProps) {
    const is2xl = useMediaQuery('(min-width: 1536px)');
    const isXlAndUp = useMediaQuery('(min-width: 1280px)');

    return (
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
            <div className="flex items-center space-x-2 text-xs-plus">
                <span>Show</span>
                <Select
                    data={perPageOptions}
                    value={meta.per_page}
                    onChange={(e) => onPerPageChange(Number(e.target.value))}
                    classNames={{
                        root: 'w-fit',
                        select: 'h-7 rounded-full py-1 text-xs ltr:pr-7! rtl:pl-7!',
                    }}
                />
                <span>entries</span>
            </div>
            <div>
                <Pagination
                    total={meta.last_page}
                    value={meta.current_page}
                    onChange={onPageChange}
                    siblings={is2xl ? 3 : isXlAndUp ? 2 : 1}
                    boundaries={isXlAndUp ? 2 : 1}
                >
                    <PaginationPrevious />
                    <PaginationItems />
                    <PaginationNext />
                </Pagination>
            </div>
            <div className="truncate text-xs-plus">
                {meta.from ?? 0} - {meta.to ?? 0} of {meta.total} entries
            </div>
        </div>
    );
}
