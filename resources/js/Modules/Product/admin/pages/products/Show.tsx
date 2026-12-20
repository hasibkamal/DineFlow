import { Head, Link, router } from '@inertiajs/react';
import clsx from 'clsx';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { ConfirmModal } from '@/Core/Admin/components';
import { BackLink } from '@/Core/Admin/components/Form';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { index as productsIndex } from '@/routes/admin/products';

import { yen } from '../../components/menu/format';
import { MenuDish } from '../../components/menu/MenuDish';
import type { Product } from '../../types/products/product';

interface AdminProductsShowProps {
    product: Product;
}

const rowButton =
    'inline-flex min-h-11 items-center justify-center rounded-[10px] border border-[#DADFE5] bg-white px-4 text-[15px] font-bold text-[#1B222B] hover:bg-[#F4F6F8]';

/** One product at a glance: photo, names, price, category and menu visibility. */
export default function AdminProductsShow({ product }: AdminProductsShowProps) {
    const { can } = usePermission();
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const active = product.status === 'active';

    const destroy = () => {
        setDeleting(true);
        router.delete(`/admin/products/${product.id}`, {
            onSuccess: () => toast.success('Product deleted'),
            onError: () => toast.error('Failed to delete product'),
            onFinish: () => {
                setDeleting(false);
                setDeleteModalOpen(false);
            },
        });
    };

    const details = [
        ['Japanese name', product.name_ja || '—'],
        ['Price (tax included)', yen(product.price)],
        ['Category', product.category?.name ?? '—'],
        ['Staff menu', active ? 'Shown' : 'Hidden'],
    ] as const;

    return (
        <>
            <Head title={product.name} />
            <div className="px-(--margin-x) pb-8">
                <BackLink
                    href={productsIndex.url({
                        query: { category: product.category_id },
                    })}
                    label="Products"
                />

                <section className="max-w-[560px] rounded-[14px] border border-[#DADFE5] bg-white p-5 sm:p-6">
                    <div className="flex items-center gap-4">
                        <MenuDish
                            photo={product.image_url}
                            art={product.art ?? product.category?.art}
                            names={[
                                product.name,
                                product.name_ja,
                                product.category?.name,
                            ]}
                            className="size-20 shrink-0 rounded-full"
                        />
                        <div className="min-w-0">
                            <h2 className="text-xl font-extrabold text-[#1B222B]">
                                {product.name}
                            </h2>
                            <span
                                className={clsx(
                                    'mt-1 inline-block rounded-[7px] px-2 py-0.5 text-sm font-bold',
                                    active
                                        ? 'bg-[#E3F4EA] text-[#1E8A4C]'
                                        : 'bg-[#EEF1F4] text-[#58636F]',
                                )}
                            >
                                {active ? 'Active' : 'Hidden'}
                            </span>
                        </div>
                    </div>

                    <dl className="mt-5 divide-y divide-[#DADFE5] border-y border-[#DADFE5]">
                        {details.map(([term, value]) => (
                            <div
                                key={term}
                                className="flex justify-between gap-4 py-2.5 text-[15px]"
                            >
                                <dt className="text-[#58636F]">{term}</dt>
                                <dd
                                    lang={
                                        term === 'Japanese name'
                                            ? 'ja'
                                            : undefined
                                    }
                                    className="text-right font-semibold text-[#1B222B] tabular-nums"
                                >
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-5 flex gap-2">
                        {can('product.edit') && (
                            <Link
                                href={`/admin/products/${product.id}/edit`}
                                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[10px] bg-[#1F5FBF] px-4 text-[15px] font-bold text-white hover:bg-[#184C99]"
                            >
                                Edit product
                            </Link>
                        )}
                        {can('product.delete') && (
                            <button
                                type="button"
                                className={clsx(rowButton, 'text-[#C8372D]')}
                                onClick={() => setDeleteModalOpen(true)}
                            >
                                Delete
                            </button>
                        )}
                    </div>
                </section>
            </div>

            <ConfirmModal
                show={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onOk={destroy}
                confirmLoading={deleting}
                messages={{
                    pending: {
                        title: 'Delete product',
                        description: `Delete "${product.name}"? It will be removed from the menu.`,
                    },
                }}
            />
        </>
    );
}

AdminProductsShow.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
