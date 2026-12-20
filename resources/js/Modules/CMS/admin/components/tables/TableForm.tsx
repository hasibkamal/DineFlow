import { PlusIcon } from '@heroicons/react/24/outline';
import { useForm } from '@inertiajs/react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
    FormCard,
    FormDialog,
    FormField,
    FormInput,
    SubmitButton,
    SwitchRow,
} from '@/Core/Admin/components/Form';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import { store, update } from '@/routes/admin/cms/tables';

import type {
    DiningTable,
    DiningTableFormData,
} from '../../types/tables/table';

/**
 * The add/edit table form from the admin design: the table number and whether
 * the table is in use.
 */
export function TableFields({
    table,
    bare = false,
    onSaved,
}: {
    table?: DiningTable | null;
    /** Drop the card frame when the form sits inside a dialog. */
    bare?: boolean;
    onSaved?: () => void;
}) {
    const isNew = !table;
    const { data, setData, submit, processing, errors, clearErrors } =
        useForm<DiningTableFormData>({
            number: table ? String(table.number) : '',
            status: table?.status === 'inactive' ? 'inactive' : 'active',
            is_archive: table?.is_archive ?? false,
        });

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        submit(isNew ? store() : update(table.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isNew ? 'Table added' : 'Table saved');
                onSaved?.();
            },
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    return (
        <FormCard id="table-form" onSubmit={save} bare={bare}>
            <FormField
                id="table-number"
                label="Table number"
                error={errors.number}
                hint="Numbers and letters, like 12 or 1A"
            >
                <FormInput
                    id="table-number"
                    value={data.number}
                    maxLength={12}
                    autoCapitalize="characters"
                    autoFocus={isNew}
                    invalid={Boolean(errors.number)}
                    onChange={(e) => {
                        setData('number', e.target.value.toUpperCase());
                        clearErrors('number');
                    }}
                />
            </FormField>

            <div className="mt-4">
                <SwitchRow
                    label="In use"
                    checked={data.status === 'active'}
                    onChange={(inUse) =>
                        setData('status', inUse ? 'active' : 'inactive')
                    }
                    error={errors.status}
                />
            </div>

            <SubmitButton processing={processing}>Save table</SubmitButton>
        </FormCard>
    );
}

type TableFormProps =
    | { mode: 'create' }
    | {
          mode: 'edit';
          /** Null when no table is being edited. */
          table: DiningTable | null;
          onClose: () => void;
      };

/**
 * The table form in the design's dialog: "Add table" opens it empty; the
 * tables screen opens it with a table to edit.
 */
export function TableForm(props: TableFormProps) {
    const { can } = usePermission();
    const [adding, setAdding] = useState(false);

    if (props.mode === 'create') {
        return can('cms.table.create') ? (
            <>
                <button
                    type="button"
                    onClick={() => setAdding(true)}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-[#1F5FBF] px-4 text-[16px] font-bold text-white hover:bg-[#184C99]"
                >
                    <PlusIcon className="size-5 stroke-2" />
                    Add table
                </button>
                <FormDialog
                    open={adding}
                    onClose={() => setAdding(false)}
                    title="Add table"
                >
                    {adding && (
                        <TableFields bare onSaved={() => setAdding(false)} />
                    )}
                </FormDialog>
            </>
        ) : null;
    }

    return (
        <FormDialog
            open={props.table !== null}
            onClose={props.onClose}
            title="Edit table"
        >
            {props.table && (
                <TableFields
                    key={props.table.id}
                    table={props.table}
                    bare
                    onSaved={props.onClose}
                />
            )}
        </FormDialog>
    );
}
