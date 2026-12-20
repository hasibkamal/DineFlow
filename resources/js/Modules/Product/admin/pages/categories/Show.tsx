import { Head, Link, router } from '@inertiajs/react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { ConfirmModal } from '@/Core/Admin/components';
import { BackLink, lineButtonClass } from '@/Core/Admin/components/Form';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { destroy, edit, index } from '@/routes/admin/product-categories';
import { index as productsIndex } from '@/routes/admin/products';

import { MenuDish } from '../../components/menu/MenuDish';
import type { ProductCategory } from '../../types/categories/category';

/** One category at a glance: names, product count and menu visibility. */
export default function AdminCategoriesShow({
    category,
}: {
    category: ProductCategory;
}) {
    const { can } = usePermission();
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const products = category.products_count ?? 0;

    const remove = () => {
        setDeleting(true);
        router.visit(destroy(category.id), {
            onSuccess: () => toast.success('Category deleted'),
            onError: () => toast.error('Failed to delete category'),
            onFinish: () => {
                setDeleting(false);
                setDeleteModalOpen(false);
            },
        });
    };

    const details = [
        ['Japanese name', category.name_ja || '—'],
        ['Products', String(products)],
        ['Staff menu', category.status === 'active' ? 'Shown' : 'Hidden'],
    ] as const;

    return (
        <>
            <Head title={category.name} />
            <div className="px-(--margin-x) pb-8">
                <BackLink href={index.url()} label="Categories" />

                <section className="max-w-[560px] rounded-[14px] border border-[#DADFE5] bg-white p-5 sm:p-6">
                    <div className="flex items-center gap-4">
                        <MenuDish
                            photo={category.image_url}
                            art={category.art}
                            names={[category.name, category.name_ja]}
                            className="size-20 shrink-0 rounded-full"
                        />
                        <h2 className="min-w-0 text-xl font-extrabold text-[#1B222B]">
                            {category.name}
                        </h2>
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

                    <div className="mt-5 flex flex-wrap gap-2">
                        {can('product.category.edit') && (
                            <Link
                                href={edit(category.id)}
                                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[10px] bg-[#1F5FBF] px-4 text-[15px] font-bold text-white hover:bg-[#184C99]"
                            >
                                Edit category
                            </Link>
                        )}
                        <Link
                            href={productsIndex.url({
                                query: { category: category.id },
                            })}
                            className={lineButtonClass}
                        >
                            View products
                        </Link>
                        {can('product.category.delete') && (
                            <button
                                type="button"
                                className={`${lineButtonClass} text-[#C8372D]`}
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
                onOk={remove}
                confirmLoading={deleting}
                messages={{
                    pending: {
                        title: 'Delete category',
                        description: `Delete "${category.name}" and its ${products} products? They will be removed from the menu.`,
                    },
                }}
            />
        </>
    );
}

AdminCategoriesShow.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
