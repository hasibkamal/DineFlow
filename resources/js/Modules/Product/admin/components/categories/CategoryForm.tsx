import { useForm } from '@inertiajs/react';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
    FieldError,
    FormCard,
    FormField,
    FormInput,
    lineButtonClass as lineButton,
    SubmitButton,
} from '@/Core/Admin/components/Form';
import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import { store, update } from '@/routes/admin/product-categories';

import {
    formatMegabytes,
    IMAGE_FILE_MAX_BYTES,
} from '../../composables/products/validationLimits';
import type {
    ProductCategory,
    ProductCategoryInput,
} from '../../types/categories/category';
import { MenuDish } from '../menu/MenuDish';

/** The add/edit category form from the admin design: photo, English and Japanese names. */
export function CategoryForm({
    category,
    bare = false,
    onSaved,
}: {
    category?: ProductCategory;
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const isNew = !category;
    const { data, setData, post, processing, errors, clearErrors, transform } =
        useForm<ProductCategoryInput>({
            name: category?.name ?? '',
            name_ja: category?.name_ja ?? '',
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

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Multipart bodies are only read on POST, so an edit spoofs PUT.
        transform((form) => (isNew ? form : { ...form, _method: 'put' }));

        post(isNew ? store.url() : update.url(category.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isNew ? 'Category added' : 'Category saved');
                onSaved?.();
            },
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    const photo = previewUrl ?? category?.image_url ?? null;

    return (
        <FormCard
            id="category-form"
            onSubmit={save}
            bare={bare}
            className="space-y-4"
        >
            <div>
                <div className="flex items-center gap-4">
                    <MenuDish
                        photo={photo}
                        art={category?.art}
                        names={[data.name, data.name_ja]}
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
            </div>

            <FormField id="category-name" label="Name" error={errors.name}>
                <FormInput
                    id="category-name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    invalid={Boolean(errors.name)}
                    autoFocus={isNew}
                />
            </FormField>

            <FormField
                id="category-name-ja"
                label="Japanese name (optional)"
                error={errors.name_ja}
            >
                <FormInput
                    id="category-name-ja"
                    lang="ja"
                    value={data.name_ja}
                    onChange={(e) => setData('name_ja', e.target.value)}
                    invalid={Boolean(errors.name_ja)}
                />
            </FormField>

            <SubmitButton processing={processing} className="mt-1">
                Save category
            </SubmitButton>
        </FormCard>
    );
}
