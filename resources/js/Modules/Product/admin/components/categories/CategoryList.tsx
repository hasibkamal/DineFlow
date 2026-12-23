import { PencilIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Link, router } from '@inertiajs/react';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { ConfirmModal } from '@/Core/Admin/components';
import { FormDialog } from '@/Core/Admin/components/Form';
import { GripIcon } from '@/Core/Admin/components/GripIcon';
import { useDragSort } from '@/Core/Admin/composables/useDragSort';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { destroy, move, reorder } from '@/routes/admin/product-categories';
import { index as productsIndex } from '@/routes/admin/products';

import type { ProductCategory } from '../../types/categories/category';
import { MenuDish } from '../menu/MenuDish';
import { CategoryForm } from './CategoryForm';

/** The categories screen of the reference design: the staff menu's category order, editable in place. */
export function CategoryList({
    categories,
}: {
    categories: ProductCategory[];
}) {
    const { can } = usePermission();
    const canEdit = can('product.category.edit');
    const [busy, setBusy] = useState<number | null>(null);
    const [deleting, setDeleting] = useState<ProductCategory | null>(null);
    const [deleteBusy, setDeleteBusy] = useState(false);
    /** The category in the add/edit dialog: 'new' when adding one. */
    const [editing, setEditing] = useState<ProductCategory | 'new' | null>(
        null,
    );

    /** The order just dropped, shown until the server confirms it. */
    const [pending, setPending] = useState<number[] | null>(null);

    const byId = new Map(categories.map((c) => [c.id, c]));
    const shown = pending
        ? pending
              .map((id) => byId.get(id))
              .filter((c): c is ProductCategory => c !== undefined)
        : categories;

    const sort = useDragSort({
        ids: shown.map((c) => c.id),
        onDrop: (ids) => save(ids),
        disabled: busy !== null || pending !== null,
    });

    function save(ids: number[]) {
        setPending(ids);
        router.post(
            reorder.url(),
            { ids },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => toast.error('Could not save the new order'),
                onFinish: () => setPending(null),
            },
        );
    }

    /** The arrow keys on the drag handle move a category one place. */
    const moveCategory = (
        category: ProductCategory,
        direction: 'up' | 'down',
    ) => {
        setBusy(category.id);
        router.post(
            move.url(category.id),
            { direction },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => toast.error('Could not move the category'),
                onFinish: () => setBusy(null),
            },
        );
    };

    const remove = () => {
        if (!deleting) {
            return;
        }

        setDeleteBusy(true);
        router.delete(destroy.url(deleting.id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Category deleted'),
            onError: () => toast.error('Failed to delete category'),
            onFinish: () => {
                setDeleteBusy(false);
                setDeleting(null);
            },
        });
    };

    return (
        <div className="max-w-[860px]">
            <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
                <p className="min-w-[200px] flex-1 text-sm text-[#58636F]">
                    The staff screen shows categories in this order. Drag a
                    category to move it
                </p>
                {can('product.category.create') && (
                    <button
                        type="button"
                        onClick={() => setEditing('new')}
                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-[#1F5FBF] px-5 font-bold text-white hover:bg-[#184C99]"
                    >
                        <PlusIcon className="size-5 stroke-2" />
                        Add category
                    </button>
                )}
            </div>

            {shown.length ? (
                <ul className="rounded-[14px] border border-[#DADFE5] bg-white px-3 py-0.5 sm:px-4 sm:py-1">
                    {shown.map((c, i) => (
                        <li
                            key={c.id}
                            ref={sort.itemRef(c.id)}
                            style={sort.style(i)}
                            className={clsx(
                                'relative flex min-h-[72px] items-center gap-1.5 bg-white sm:min-h-16 sm:gap-2.5',
                                i > 0 && 'border-t border-[#EBEEF2]',
                                sort.isDragged(i)
                                    ? 'z-10 rounded-[10px] shadow-[0_6px_18px_rgba(20,28,38,0.16)]'
                                    : sort.active &&
                                          'transition-transform duration-150',
                                c.status !== 'active' &&
                                    !sort.isDragged(i) &&
                                    'opacity-55',
                            )}
                        >
                            {canEdit && (
                                <button
                                    type="button"
                                    aria-label={`Move ${c.name}: drag, or use the arrow keys`}
                                    disabled={busy !== null || pending !== null}
                                    {...sort.handle(i)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'ArrowUp' && i > 0) {
                                            e.preventDefault();
                                            moveCategory(c, 'up');
                                        } else if (
                                            e.key === 'ArrowDown' &&
                                            i < shown.length - 1
                                        ) {
                                            e.preventDefault();
                                            moveCategory(c, 'down');
                                        }
                                    }}
                                    className={clsx(
                                        '-ml-2 grid h-11 w-8 flex-none touch-none place-items-center rounded-lg text-[#8A95A1] hover:bg-[#F4F6F8] hover:text-[#58636F] disabled:opacity-35',
                                        sort.isDragged(i)
                                            ? 'cursor-grabbing'
                                            : 'cursor-grab',
                                    )}
                                >
                                    <GripIcon />
                                </button>
                            )}
                            <MenuDish
                                photo={c.image_url}
                                art={c.art}
                                names={[c.name]}
                                className="h-[42px] w-[50px] flex-none rounded-lg"
                            />
                            <Link
                                href={productsIndex({
                                    query: { category: c.id },
                                })}
                                className="min-w-0 flex-1 text-left leading-[1.35]"
                            >
                                <b className="block">
                                    {c.name}
                                    {c.name_ja && (
                                        <span
                                            lang="ja"
                                            className="ml-2 font-semibold text-[#58636F]"
                                        >
                                            {c.name_ja}
                                        </span>
                                    )}
                                </b>
                                <small className="block text-sm text-[#58636F]">
                                    {c.products_count ?? 0} products
                                    {c.status !== 'active' && ' · hidden'}
                                </small>
                            </Link>
                            {canEdit && (
                                <IconButton
                                    label={`Edit ${c.name}`}
                                    onClick={() => setEditing(c)}
                                >
                                    <PencilIcon className="size-5" />
                                </IconButton>
                            )}
                            {can('product.category.delete') && (
                                <IconButton
                                    label={`Delete ${c.name}`}
                                    onClick={() => setDeleting(c)}
                                >
                                    <TrashIcon className="size-5" />
                                </IconButton>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="grid gap-1 rounded-[14px] border border-[#DADFE5] bg-white px-5 py-10 text-center">
                    <b>No categories yet</b>
                    <span className="text-[#58636F]">
                        Add a category to group the menu on the staff screen
                    </span>
                </div>
            )}

            <FormDialog
                open={editing !== null}
                onClose={() => setEditing(null)}
                title={editing === 'new' ? 'Add category' : 'Edit category'}
            >
                {editing !== null && (
                    <CategoryForm
                        key={editing === 'new' ? 'new' : editing.id}
                        category={editing === 'new' ? undefined : editing}
                        bare
                        onSaved={() => setEditing(null)}
                    />
                )}
            </FormDialog>

            <ConfirmModal
                show={deleting !== null}
                onClose={() => setDeleting(null)}
                onOk={remove}
                confirmLoading={deleteBusy}
                messages={{
                    pending: {
                        title: 'Delete category',
                        description: `Delete "${deleting?.name ?? ''}" and its ${deleting?.products_count ?? 0} products? They disappear from the staff menu.`,
                    },
                }}
            />
        </div>
    );
}

function IconButton({
    label,
    disabled,
    onClick,
    children,
}: {
    label: string;
    disabled?: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className="grid h-8 w-9 place-items-center rounded-lg text-[#58636F] hover:bg-[#F4F6F8] disabled:opacity-35 sm:size-11 sm:w-9"
        >
            {children}
        </button>
    );
}
