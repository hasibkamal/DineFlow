import {
    MagnifyingGlassIcon,
    PencilIcon,
    PlusIcon,
    TrashIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { Link, router } from '@inertiajs/react';
import clsx from 'clsx';
import type { CSSProperties, ReactNode } from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { ConfirmModal } from '@/Core/Admin/components';
import { FormDialog } from '@/Core/Admin/components/Form';
import { GripIcon } from '@/Core/Admin/components/GripIcon';
import { moveId, useDragSort } from '@/Core/Admin/composables/useDragSort';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { index as categoriesIndex } from '@/routes/admin/product-categories';
import { reorder, show } from '@/routes/admin/products';

import type { useProductMenu } from '../../composables/products/useProductMenu';
import type {
    Product,
    ProductCategory,
    ProductFilters,
} from '../../types/products/product';
import { yen } from '../menu/format';
import { MenuDish } from '../menu/MenuDish';
import { MenuSwitch } from '../menu/MenuSwitch';
import { ProductForm } from './ProductForm';

const STATES = [
    { value: 'all', label: 'Active and hidden' },
    { value: 'active', label: 'Active' },
    { value: 'hidden', label: 'Hidden' },
];

interface ProductGridProps {
    products: Product[];
    categories: ProductCategory[];
    categoryCounts: Record<string, number>;
    filters: ProductFilters;
    menu: ReturnType<typeof useProductMenu>;
}

/** The products screen of the reference design: categories on the side, product cards beside them. */
export function ProductGrid({
    products,
    categories,
    categoryCounts,
    filters,
    menu,
}: ProductGridProps) {
    const { can } = usePermission();
    const [search, setSearch] = useState(filters.search ?? '');
    const [deleting, setDeleting] = useState<Product | null>(null);
    const [deleteBusy, setDeleteBusy] = useState(false);
    /** The product in the add/edit dialog: 'new' when adding one. */
    const [editing, setEditing] = useState<Product | 'new' | null>(null);

    const activeCategory = filters.category ? Number(filters.category) : null;
    const total = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
    const categoryName = (id: number | null) =>
        categories.find((c) => c.id === id)?.name ?? '';

    /** The order just dropped, shown until the server confirms it. */
    const [pending, setPending] = useState<number[] | null>(null);
    const byId = new Map(products.map((p) => [p.id, p]));
    const shown = pending
        ? pending
              .map((id) => byId.get(id))
              .filter((p): p is Product => p !== undefined)
        : products;

    /**
     * Products can be dragged only when one category's whole list is on screen: the order is
     * per category, and a search or a status filter would leave some of its products out.
     */
    const canSort = can('product.edit');
    const sortable =
        canSort &&
        activeCategory !== null &&
        !filters.search &&
        (filters.status ?? 'all') === 'all' &&
        products.length > 1 &&
        products.length === (categoryCounts[activeCategory] ?? 0);

    const save = (ids: number[]) => {
        if (activeCategory === null) {
            return;
        }

        setPending(ids);
        router.post(
            reorder.url(),
            { category_id: activeCategory, ids },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => toast.error('Could not save the new order'),
                onFinish: () => setPending(null),
            },
        );
    };

    const sort = useDragSort({
        ids: shown.map((p) => p.id),
        onDrop: save,
        disabled: !sortable || pending !== null,
    });

    const onSearch = (value: string) => {
        setSearch(value);
        menu.setSearch(value);
    };

    return (
        <div className="grid items-start gap-[18px] lg:grid-cols-[208px_minmax(0,1fr)]">
            <nav
                aria-label="Categories"
                className="-mx-1 flex gap-2 overflow-x-auto px-1 lg:sticky lg:top-[72px] lg:mx-0 lg:grid lg:gap-0.5 lg:overflow-visible lg:px-0"
            >
                <SideButton
                    on={!activeCategory}
                    label="All products"
                    count={total}
                    onClick={() => menu.setCategory(null)}
                />
                {categories.map((c) => (
                    <SideButton
                        key={c.id}
                        on={activeCategory === c.id}
                        label={c.name}
                        count={categoryCounts[c.id] ?? 0}
                        onClick={() => menu.setCategory(c.id)}
                    />
                ))}
                {can('product.category.view') && (
                    <Link
                        href={categoriesIndex()}
                        className="mt-2 hidden min-h-[42px] items-center gap-2 rounded-[9px] px-3 font-semibold text-[#1F5FBF] hover:bg-white lg:flex"
                    >
                        <PencilIcon className="size-[18px]" />
                        Edit categories
                    </Link>
                )}
            </nav>

            <div className="min-w-0">
                <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
                    <div className="relative max-w-[380px] min-w-[200px] flex-1">
                        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-[#58636F]" />
                        <input
                            type="text"
                            value={search}
                            placeholder="Search products"
                            aria-label="Search products"
                            onChange={(e) => onSearch(e.target.value)}
                            className="h-11 w-full rounded-[10px] border border-[#DADFE5] bg-white px-11 text-[15px] focus:border-[#1F5FBF] focus:ring-2 focus:ring-[#1F5FBF]/20 focus:outline-none"
                        />
                        {search && (
                            <button
                                type="button"
                                aria-label="Clear"
                                onClick={() => onSearch('')}
                                className="absolute top-0 right-0 grid size-11 place-items-center text-[#58636F]"
                            >
                                <XMarkIcon className="size-5" />
                            </button>
                        )}
                    </div>
                    <select
                        aria-label="Status"
                        value={filters.status ?? 'all'}
                        onChange={(e) => menu.setStatus(e.target.value)}
                        className="h-11 max-w-[220px] rounded-[10px] border border-[#DADFE5] bg-white px-3 text-[15px] font-medium"
                    >
                        {STATES.map((s) => (
                            <option key={s.value} value={s.value}>
                                {s.label}
                            </option>
                        ))}
                    </select>
                    {can('product.create') && (
                        <button
                            type="button"
                            onClick={() => setEditing('new')}
                            className="ml-auto inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-[#1F5FBF] px-5 font-bold text-white hover:bg-[#184C99]"
                        >
                            <PlusIcon className="size-5 stroke-2" />
                            Add product
                        </button>
                    )}
                </div>

                {canSort && products.length > 1 && (
                    <p className="mb-3 text-sm text-[#58636F]">
                        {sortable
                            ? 'Drag a product to change its place on the staff menu'
                            : activeCategory === null
                              ? 'Pick a category to change the order of its products'
                              : 'Clear the search and show active and hidden products to change the order'}
                    </p>
                )}

                {shown.length ? (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(164px,1fr))] sm:gap-3">
                        {shown.map((p, i) => (
                            <ProductCard
                                key={p.id}
                                product={p}
                                cardRef={sort.itemRef(p.id)}
                                style={sort.style(i)}
                                dragged={sort.isDragged(i)}
                                settling={sort.active && !sort.isDragged(i)}
                                handle={
                                    sortable ? (
                                        <button
                                            type="button"
                                            aria-label={`Move ${p.name}: drag, or use the arrow keys`}
                                            disabled={pending !== null}
                                            {...sort.handle(i)}
                                            onKeyDown={(e) => {
                                                const step =
                                                    e.key === 'ArrowLeft' ||
                                                    e.key === 'ArrowUp'
                                                        ? -1
                                                        : e.key ===
                                                                'ArrowRight' ||
                                                            e.key ===
                                                                'ArrowDown'
                                                          ? 1
                                                          : 0;
                                                const to = i + step;

                                                if (
                                                    step !== 0 &&
                                                    to >= 0 &&
                                                    to < shown.length
                                                ) {
                                                    e.preventDefault();
                                                    save(
                                                        moveId(
                                                            shown.map(
                                                                (x) => x.id,
                                                            ),
                                                            i,
                                                            to,
                                                        ),
                                                    );
                                                }
                                            }}
                                            className={clsx(
                                                'absolute top-2 left-2 z-[1] grid size-10 touch-none place-items-center rounded-[10px] bg-white/95 text-[#58636F] shadow-[0_1px_4px_rgba(20,28,38,0.18)] hover:text-[#1B222B] disabled:opacity-40',
                                                sort.isDragged(i)
                                                    ? 'cursor-grabbing'
                                                    : 'cursor-grab',
                                            )}
                                        >
                                            <GripIcon />
                                        </button>
                                    ) : null
                                }
                                categoryName={
                                    p.category?.name ??
                                    categoryName(p.category_id)
                                }
                                canEdit={can('product.edit')}
                                canDelete={can('product.delete')}
                                onToggle={() => menu.toggleActive(p)}
                                onEdit={() => setEditing(p)}
                                onDelete={() => setDeleting(p)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid gap-1 rounded-[14px] border border-[#DADFE5] bg-white px-5 py-10 text-center">
                        <b>No products here</b>
                        <span className="text-[#58636F]">
                            Change the filters, or add a product to this
                            category
                        </span>
                    </div>
                )}
            </div>

            <FormDialog
                open={editing !== null}
                onClose={() => setEditing(null)}
                title={editing === 'new' ? 'Add product' : 'Edit product'}
            >
                {editing !== null && (
                    <ProductForm
                        key={editing === 'new' ? 'new' : editing.id}
                        product={editing === 'new' ? undefined : editing}
                        bare
                        onSaved={() => setEditing(null)}
                    />
                )}
            </FormDialog>

            <ConfirmModal
                show={deleting !== null}
                onClose={() => setDeleting(null)}
                confirmLoading={deleteBusy}
                onOk={() => {
                    if (!deleting) {
                        return;
                    }

                    setDeleteBusy(true);
                    menu.remove(deleting, () => {
                        setDeleteBusy(false);
                        setDeleting(null);
                    });
                }}
                messages={{
                    pending: {
                        title: 'Delete product',
                        description: `Delete "${deleting?.name ?? ''}"? It disappears from the menu and the admin.`,
                    },
                }}
            />
        </div>
    );
}

function SideButton({
    on,
    label,
    count,
    onClick,
}: {
    on: boolean;
    label: string;
    count: number;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-pressed={on}
            onClick={onClick}
            className={clsx(
                'flex min-h-[42px] flex-none items-center justify-between gap-2 rounded-full border-[1.5px] px-3 text-left font-semibold whitespace-nowrap lg:rounded-[9px] lg:border-0 lg:py-1',
                on
                    ? 'border-[#1F5FBF] bg-[#1F5FBF] text-white lg:bg-white lg:font-extrabold lg:text-[#184C99] lg:shadow-[inset_0_0_0_1px_#DADFE5]'
                    : 'border-[#DADFE5] bg-white hover:bg-white lg:bg-transparent',
            )}
        >
            {label}
            <b
                className={clsx(
                    'font-semibold',
                    on ? 'text-white/80 lg:text-[#58636F]' : 'text-[#58636F]',
                )}
            >
                {count}
            </b>
        </button>
    );
}

function ProductCard({
    product,
    cardRef,
    style,
    dragged,
    settling,
    handle,
    categoryName,
    canEdit,
    canDelete,
    onToggle,
    onEdit,
    onDelete,
}: {
    product: Product;
    cardRef: (element: HTMLElement | null) => void;
    style?: CSSProperties;
    /** Being dragged: lifted above the others. */
    dragged: boolean;
    /** Another card is being dragged: slide smoothly to the new place. */
    settling: boolean;
    handle: ReactNode;
    categoryName: string;
    canEdit: boolean;
    canDelete: boolean;
    onToggle: () => void;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const active = product.status === 'active';
    const bodyClass = clsx(
        'flex flex-1 cursor-pointer flex-col pb-2 text-left',
        !active && 'opacity-50',
    );
    const body = (
        <>
            <MenuDish
                photo={product.image_url}
                art={product.art}
                names={[product.name, categoryName]}
                className={clsx(
                    'mb-2 aspect-[5/3] w-full bg-[#EEF1F4]',
                    !product.image_url && 'p-2',
                )}
            />
            <span className="flex-1 px-3 leading-[1.3] font-bold">
                {product.name}
            </span>
            <span className="px-3 text-[13px] text-[#58636F]">
                {categoryName}
            </span>
            <b className="mt-1 px-3 text-[17px]">{yen(product.price)}</b>
        </>
    );

    return (
        <article
            ref={cardRef}
            style={style}
            className={clsx(
                'relative flex flex-col overflow-hidden rounded-[14px] border border-[#DADFE5] bg-white',
                dragged && 'z-10 shadow-[0_10px_28px_rgba(20,28,38,0.22)]',
                settling && 'transition-transform duration-150',
            )}
        >
            {handle}
            {canEdit ? (
                <button
                    type="button"
                    aria-label={`Edit ${product.name}`}
                    onClick={onEdit}
                    className={bodyClass}
                >
                    {body}
                </button>
            ) : (
                <Link href={show(product.id)} className={bodyClass}>
                    {body}
                </Link>
            )}
            <footer className="flex items-center justify-between border-t border-[#EBEEF2] py-0.5 pr-1 pl-3">
                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[13px] font-semibold">
                    <MenuSwitch
                        checked={active}
                        disabled={!canEdit}
                        aria-label={`${product.name}, Active`}
                        onChange={onToggle}
                    />
                    <span>{active ? 'Active' : 'Hidden'}</span>
                </label>
                {canDelete && (
                    <button
                        type="button"
                        aria-label={`Delete ${product.name}`}
                        onClick={onDelete}
                        className="grid size-11 place-items-center rounded-lg text-[#58636F] hover:bg-[#F4F6F8]"
                    >
                        <TrashIcon className="size-5" />
                    </button>
                )}
            </footer>
        </article>
    );
}
