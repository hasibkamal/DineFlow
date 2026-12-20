import { Link } from '@inertiajs/react';
import { index as categoriesIndex } from '@/routes/admin/product-categories';
import { index as productsIndex } from '@/routes/admin/products';
import type { CoreDashboardData } from '../../types/dashboard';
import { Card } from './Card';

/** The menu at a glance: product counts by status, categories and the latest additions. */
export function MenuSummary({ dashboard }: { dashboard: CoreDashboardData }) {
    const { products, catalog } = dashboard;
    const stats = [
        ['Products', products.total, productsIndex.url()],
        [
            'Active',
            products.active,
            productsIndex.url({ query: { status: 'active' } }),
        ],
        [
            'Hidden',
            products.hidden,
            productsIndex.url({ query: { status: 'hidden' } }),
        ],
        ['Categories', catalog.categories, categoriesIndex.url()],
    ] as const;

    return (
        <Card title="Menu" className="lg:col-span-5">
            <dl className="grid grid-cols-2 gap-2">
                {stats.map(([label, value, href]) => (
                    <Link
                        key={label}
                        href={href}
                        className="rounded-[10px] bg-[#F4F6F8] px-3 py-2.5 hover:bg-[#EEF1F4]"
                    >
                        <dt className="text-sm text-[#58636F]">{label}</dt>
                        <dd className="text-xl font-bold tabular-nums">
                            {value}
                        </dd>
                    </Link>
                ))}
            </dl>
            {dashboard.recent_products.length > 0 && (
                <>
                    <h3 className="mt-4 mb-1 text-sm font-bold text-[#58636F]">
                        Recently added
                    </h3>
                    <ul className="divide-y divide-[#DADFE5] text-[15px]">
                        {dashboard.recent_products.map((product) => (
                            <li
                                key={product.id}
                                className="flex justify-between gap-3 py-1.5"
                            >
                                <span className="truncate font-semibold">
                                    {product.name}
                                </span>
                                <span className="shrink-0 text-[#58636F]">
                                    {product.category ?? '—'}
                                </span>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </Card>
    );
}
