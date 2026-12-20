import { useForm } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
    FieldError,
    FormCard,
    formInputClass as input,
    formLabelClass as label,
    lineButtonClass as lineButton,
} from '@/Core/Admin/components/Form';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';

import { useProductForm } from '../../composables/products/useProductForm';
import {
    formatMegabytes,
    IMAGE_FILE_MAX_BYTES,
    PRICE_MAX,
} from '../../composables/products/validationLimits';
import type { CreateProductInput, Product } from '../../types/products/product';
import { MenuDish } from '../menu/MenuDish';
import { MenuSwitch } from '../menu/MenuSwitch';

/** The category to preselect when adding: the one the product list was filtered to. */
function categoryFromUrl(): number | null {
    if (typeof window === 'undefined') {
        return null;
    }

    const category = new URLSearchParams(window.location.search).get(
        'category',
    );

    return category ? Number(category) : null;
}

/**
 * The add/edit product form from the admin design: photo, names, price,
 * category and whether the product shows on the staff menu.
 */
export function ProductForm({
    product,
    bare = false,
    onSaved,
}: {
    product?: Product;
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const isNew = !product;
    const { categories } = useProductForm();
    const { data, setData, post, processing, errors, clearErrors, transform } =
        useForm<CreateProductInput>({
            category_id:
                product?.category_id ??
                categoryFromUrl() ??
                categories[0]?.id ??
                null,
            name: product?.name ?? '',
            name_ja: product?.name_ja ?? '',
            price: product ? String(product.price) : '',
            sort_order:
                product?.sort_order != null ? String(product.sort_order) : '',
            status: product?.status === 'hidden' ? 'hidden' : 'active',
            image: null,
        });
    const [photoError, setPhotoError] = useState<string | null>(null);

    const previewUrl = useMemo(
        () => (data.image ? URL.createObjectURL(data.image) : null),
        [data.image],
    );

    useEffect(
        () => () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        },
        [previewUrl],
    );

    const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';

        if (file && file.size > IMAGE_FILE_MAX_BYTES) {
            setPhotoError(
                `The photo must be ${formatMegabytes(IMAGE_FILE_MAX_BYTES)} or smaller.`,
            );

            return;
        }

        setPhotoError(null);
        clearErrors('image');
        setData('image', file);
    };

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Multipart bodies are only read on POST, so an edit spoofs PUT.
        transform((form) => (isNew ? form : { ...form, _method: 'put' }));

        post(isNew ? '/admin/products' : `/admin/products/${product.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isNew ? 'Product added' : 'Product saved');
                onSaved?.();
            },
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    const photo = previewUrl ?? product?.image_url ?? null;
    const selectedCategory = categories.find(
        (category) => category.id === data.category_id,
    );

    return (
        <FormCard id="product-form" onSubmit={submit} bare={bare}>
            <div className="mb-5 flex items-center gap-4">
                <MenuDish
                    photo={photo}
                    art={product?.art ?? selectedCategory?.art}
                    names={[data.name, data.name_ja, selectedCategory?.name]}
                    className="size-20 shrink-0 rounded-full"
                />
                <div className="flex flex-wrap gap-2">
                    <label className={lineButton}>
                        <NavIcon name="camera" className="size-[18px]" />
                        {photo ? 'Change photo' : 'Add photo'}
                        <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={pickPhoto}
                        />
                    </label>
                    {data.image && (
                        <button
                            type="button"
                            className="min-h-10 px-2 text-[15px] font-bold text-[#1F5FBF] hover:underline"
                            onClick={() => setData('image', null)}
                        >
                            Remove photo
                        </button>
                    )}
                </div>
            </div>
            <FieldError message={photoError ?? errors.image} />

            <label htmlFor="product-name" className={label}>
                Name
            </label>
            <input
                id="product-name"
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
                aria-invalid={Boolean(errors.name)}
                className={input}
                autoFocus={isNew}
            />
            <FieldError message={errors.name} />

            <label htmlFor="product-name-ja" className={clsx(label, 'mt-4')}>
                Japanese name (optional)
            </label>
            <input
                id="product-name-ja"
                lang="ja"
                value={data.name_ja}
                onChange={(e) => setData('name_ja', e.target.value)}
                aria-invalid={Boolean(errors.name_ja)}
                className={input}
            />
            <FieldError message={errors.name_ja} />

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="product-price" className={label}>
                        Price (¥, tax included)
                    </label>
                    <input
                        id="product-price"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={PRICE_MAX}
                        step={1}
                        value={data.price}
                        onChange={(e) => setData('price', e.target.value)}
                        aria-invalid={Boolean(errors.price)}
                        className={clsx(input, 'tabular-nums')}
                    />
                    <FieldError message={errors.price} />
                </div>
                <div>
                    <label htmlFor="product-category" className={label}>
                        Category
                    </label>
                    <select
                        id="product-category"
                        value={data.category_id ?? ''}
                        onChange={(e) =>
                            setData(
                                'category_id',
                                e.target.value ? Number(e.target.value) : null,
                            )
                        }
                        aria-invalid={Boolean(errors.category_id)}
                        className={input}
                    >
                        {data.category_id === null && (
                            <option value="">Choose a category</option>
                        )}
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    <FieldError message={errors.category_id} />
                </div>
            </div>

            <label className="mt-5 flex min-h-12 cursor-pointer items-center justify-between gap-4 border-t border-[#DADFE5] pt-4 text-[16px] font-semibold text-[#1B222B]">
                Show on the staff menu
                <MenuSwitch
                    checked={data.status === 'active'}
                    onChange={(e) =>
                        setData(
                            'status',
                            e.target.checked ? 'active' : 'hidden',
                        )
                    }
                />
            </label>
            <FieldError message={errors.status} />

            <button
                type="submit"
                disabled={processing}
                className="mt-5 h-12 w-full rounded-[10px] bg-[#1F5FBF] text-[16px] font-bold text-white hover:bg-[#184C99] disabled:opacity-60"
            >
                {isNew ? 'Add product' : 'Save product'}
            </button>
        </FormCard>
    );
}
