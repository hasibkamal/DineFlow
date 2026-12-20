import type { Row, RowData } from '@tanstack/react-table';

import type { ItemViewType } from '@/Core/Admin/components/ItemViewTypeSelect';

declare module '@tanstack/react-table' {
    interface TableMeta<TData extends RowData> {
        deleteRow?: (
            row: Row<TData>,
            options?: { onFinish?: () => void },
        ) => void;
        deleteRows?: (rows: Row<TData>[]) => void | Promise<void>;
        editRow?: (row: Row<TData>) => void;
        publishRow?: (
            row: Row<TData>,
            options?: { onFinish?: () => void },
        ) => void;
        setViewType?: (
            updater: ItemViewType | ((state: ItemViewType) => ItemViewType),
        ) => void;
    }

    interface TableState {
        viewType?: ItemViewType;
    }
}
