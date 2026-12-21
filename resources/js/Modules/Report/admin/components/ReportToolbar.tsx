import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import {
    PeriodFilter,
    useListVisit,
} from '@/Modules/Order/admin/components/orders/DeskGrid';

import type {
    CategoryOption,
    ProductOption,
    ReportFilters,
} from '../types/reports';

/**
 * The bar above a report: the period, the category and item filters (item reports only),
 * and the CSV download and print buttons.
 */
export function ReportToolbar({
    url,
    filters,
    categories,
    products,
    hasRows,
    onCsv,
    onPrint,
}: {
    url: string;
    filters: ReportFilters;
    categories?: CategoryOption[];
    products?: ProductOption[];
    hasRows: boolean;
    onCsv: () => void;
    onPrint: () => void;
}) {
    const visit = useListVisit(url, {
        period: filters.period,
        from: filters.period === 'custom' ? filters.from : undefined,
        to: filters.period === 'custom' ? filters.to : undefined,
        category: filters.category ?? undefined,
        product: filters.product ?? undefined,
    });
    const items = (products ?? []).filter(
        (product) =>
            !filters.category || product.category_id === filters.category,
    );

    return (
        <div className="fl">
            <PeriodFilter filters={filters} onVisit={visit} />
            {categories ? (
                <select
                    aria-label="Category"
                    value={filters.category ?? ''}
                    onChange={(e) =>
                        visit({
                            category: e.target.value || undefined,
                            product: undefined,
                        })
                    }
                >
                    <option value="">All categories</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            ) : null}
            {products ? (
                <select
                    aria-label="Item"
                    value={filters.product ?? ''}
                    onChange={(e) =>
                        visit({ product: e.target.value || undefined })
                    }
                >
                    <option value="">All items</option>
                    {items.map((product) => (
                        <option key={product.id} value={product.id}>
                            {product.name}
                        </option>
                    ))}
                </select>
            ) : null}
            <span className="push dl2">
                <button
                    type="button"
                    className="btn line"
                    disabled={!hasRows}
                    onClick={onCsv}
                >
                    <NavIcon name="download" className="ic" />
                    Excel (CSV)
                </button>
                <button
                    type="button"
                    className="btn line"
                    disabled={!hasRows}
                    onClick={onPrint}
                >
                    <NavIcon name="printer" className="ic" />
                    PDF or print
                </button>
            </span>
        </div>
    );
}
