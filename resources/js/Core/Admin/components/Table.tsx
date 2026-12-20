import clsx from 'clsx';
import type { ElementType, ForwardedRef, ReactNode } from 'react';
import { forwardRef } from 'react';

import type {
    PolymorphicComponentProps,
    PolymorphicRef,
} from '@/Core/Admin/types/polymorphic';

type TableOwnProps<T extends ElementType = 'table'> = {
    component?: T;
    children?: ReactNode;
    className?: string;
    hoverable?: boolean;
    zebra?: boolean;
};

export type TableProps<E extends ElementType = 'table'> =
    PolymorphicComponentProps<E, TableOwnProps<E>>;

const TableInner = forwardRef(
    <E extends ElementType = 'table'>(props: any, ref: ForwardedRef<any>) => {
        const { component, children, className, hoverable, zebra, ...rest } =
            props as TableProps<E>;
        const Component = component || 'table';

        return (
            <Component
                className={clsx(
                    'table',
                    hoverable && 'is-hoverable',
                    zebra && 'is-zebra',
                    className,
                )}
                ref={ref}
                {...rest}
            >
                {children}
            </Component>
        );
    },
);

type TableComponent = (<E extends ElementType = 'table'>(
    props: TableProps<E> & { ref?: PolymorphicRef<E> },
) => ReactNode) & { displayName?: string };

export const Table = TableInner as TableComponent;
Table.displayName = 'Table';

type TableTagOwnProps<T extends ElementType> = {
    component?: T;
    className?: string;
    children?: ReactNode;
};

type TableTagProps<T extends ElementType> = PolymorphicComponentProps<
    T,
    TableTagOwnProps<T>
>;

function createTableTagComponent({
    className: defaultClassName,
    component: defaultComponent,
}: {
    className: string;
    component: ElementType;
}) {
    function TableTagComponent<
        T extends ElementType = typeof defaultComponent,
    >({ component, className, children, ...rest }: TableTagProps<T>) {
        const Component = component || defaultComponent;

        return (
            <Component className={clsx(defaultClassName, className)} {...rest}>
                {children}
            </Component>
        );
    }

    TableTagComponent.displayName =
        typeof defaultComponent === 'string'
            ? defaultComponent
            : 'TableTagComponent';

    return TableTagComponent;
}

export const TBody = createTableTagComponent({
    className: 'table-tbody group/tbody',
    component: 'tbody',
});
export const THead = createTableTagComponent({
    className: 'table-thead group/thead',
    component: 'thead',
});
export const TFoot = createTableTagComponent({
    className: 'table-tfoot group/tfoot',
    component: 'tfoot',
});
export const Tr = createTableTagComponent({
    className: 'table-tr group/tr',
    component: 'tr',
});
export const Th = createTableTagComponent({
    className: 'table-th group/th',
    component: 'th',
});
export const Td = createTableTagComponent({
    className: 'table-td group/td',
    component: 'td',
});
