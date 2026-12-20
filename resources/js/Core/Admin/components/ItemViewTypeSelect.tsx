import type { Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { TbGridDots, TbList } from 'react-icons/tb';

import { createScopedKeydownHandler } from '@/Core/Admin/utils/scoped-keydown-handler';
import { Button } from './Button';

export type ItemViewType = 'list' | 'grid';

export function ItemViewTypeSelect({
    table,
    viewType: viewTypeProp,
}: {
    table: Table<any>;
    viewType?: ItemViewType;
}) {
    const setViewType = table.options.meta?.setViewType;
    const viewType = viewTypeProp ?? table.getState()?.viewType;

    return (
        <div
            data-tab
            className="flex rounded-md bg-[#E5E5E5] px-1 py-1 text-xs-plus text-gray-800"
        >
            <Button
                data-tooltip
                data-tooltip-content="List View"
                data-tab-item
                className={clsx(
                    'shrink-0 rounded-sm px-1.5 py-1 font-medium whitespace-nowrap',
                    viewType === 'list'
                        ? 'bg-white shadow-sm'
                        : 'hover:text-gray-900 focus:text-gray-900',
                )}
                unstyled
                onKeyDown={createScopedKeydownHandler({
                    siblingSelector: '[data-tab-item]',
                    parentSelector: '[data-tab]',
                    activateOnFocus: true,
                    loop: false,
                    orientation: 'horizontal',
                })}
                onClick={() => setViewType?.('list')}
            >
                <TbList className="size-4.5" />
            </Button>

            <Button
                data-tooltip
                data-tooltip-content="Grid View"
                data-tab-item
                className={clsx(
                    'shrink-0 rounded-sm px-1.5 py-1 font-medium whitespace-nowrap',
                    viewType === 'grid'
                        ? 'bg-white shadow-sm'
                        : 'hover:text-gray-900 focus:text-gray-900',
                )}
                unstyled
                onKeyDown={createScopedKeydownHandler({
                    siblingSelector: '[data-tab-item]',
                    parentSelector: '[data-tab]',
                    activateOnFocus: true,
                    loop: false,
                    orientation: 'horizontal',
                })}
                onClick={() => setViewType?.('grid')}
            >
                <TbGridDots className="size-4.5" />
            </Button>
        </div>
    );
}
