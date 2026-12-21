import { useForm, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { usePermission } from '@/Core/Admin/composables/usePermission';
import type {
    Configuration,
    ConfigurationFormData,
} from '@/Modules/CMS/admin/types/configurations/configuration';
import Ticket from '@/Modules/Order/admin/components/orders/Ticket';
import { receiptSettings } from '@/Modules/Order/admin/composables/orders/desk';
import type { Slip } from '@/Modules/Order/admin/composables/orders/desk';
import type { Order } from '@/Modules/Order/admin/types/orders/order';

import { ImageUploadField } from './fields';

interface ConfigurationFormProps {
    configuration: Configuration;
}

const RECEIPT_FIELDS = [
    ['restaurant_name', 'Restaurant name', undefined],
    ['registration_number', 'Invoice registration number (T + 13 digits)', 'T'],
    ['receipt_footer', 'Closing line', undefined],
    ['receipt_credit', 'Second closing line', undefined],
] as const;

const SWITCHES = [
    ['auto_print_kitchen', 'Print kitchen tickets automatically'],
    ['auto_print_receipt', 'Print the receipt automatically after payment'],
    ['kitchen_prices', 'Show prices on kitchen tickets'],
] as const;

/** A sample receipt for the preview, priced with the draft tax rate. */
const sampleSlip = (staff: string, taxDineIn: number): Slip => {
    const order = { id: 0, table_number: '1' } as Order;
    const lines = [
        { name: 'Butter Chicken Curry', qty: 1, price: 1500, rate: taxDineIn },
        { name: 'Garlic Naan', qty: 2, price: 600, rate: taxDineIn },
    ];

    return {
        kind: 'receipt',
        order,
        no: 'ORD-000000-000001',
        table: '1',
        tname: 'Table 1',
        at: new Date().toISOString(),
        staff,
        lines,
        total: 2700,
        pay: { cash: 2700, card: 0, paypay: 0 },
        got: 3000,
        taxes: [
            {
                rate: taxDineIn,
                amount: 2700,
                tax: Math.floor((2700 * taxDineIn) / (100 + taxDineIn)),
            },
        ],
    };
};

/** The settings page from the admin design: what goes on the receipt, tax, printing and the logo. */
export function ConfigurationForm({ configuration }: ConfigurationFormProps) {
    const { can } = usePermission();
    const canEdit = can('cms.configuration.edit');
    const staff =
        usePage<{ auth?: { user?: { name?: string } } }>().props.auth?.user
            ?.name ?? 'Staff';
    const { data, setData, post, processing, errors, isDirty } =
        useForm<ConfigurationFormData>({
            restaurant_name: configuration.restaurant_name ?? '',
            logo: null,
            registration_number: configuration.registration_number ?? '',
            receipt_footer: configuration.receipt_footer ?? '',
            receipt_credit: configuration.receipt_credit ?? '',
            tax_dine_in: configuration.tax_dine_in ?? 10,
            tax_takeout: configuration.tax_takeout ?? 8,
            paper_width: configuration.paper_width ?? 80,
            auto_print_kitchen: configuration.auto_print_kitchen ?? true,
            auto_print_receipt: configuration.auto_print_receipt ?? false,
            kitchen_prices: configuration.kitchen_prices ?? false,
            status:
                (configuration.status as ConfigurationFormData['status']) ??
                'active',
            is_archive: configuration.is_archive ?? false,
            _method: 'PUT',
        });

    const logoPreview = useObjectUrl(data.logo);
    const draft = receiptSettings(data);
    const sample = useMemo(
        () => sampleSlip(staff, draft.tax_dine_in),
        [staff, draft.tax_dine_in],
    );

    const save = (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        post('/admin/cms/configuration', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => toast.success('Settings saved'),
            onError: () => toast.error('Check the highlighted fields'),
        });
    };

    return (
        <form
            className="od sett"
            onSubmit={save}
            encType="multipart/form-data"
            noValidate
        >
            <div>
                <section className="card">
                    <h2>On the receipt</h2>
                    {RECEIPT_FIELDS.map(([key, label, placeholder]) => (
                        <div key={key}>
                            <label htmlFor={`set-${key}`}>{label}</label>
                            <input
                                id={`set-${key}`}
                                className="mt-1.5"
                                value={data[key]}
                                placeholder={placeholder}
                                aria-invalid={Boolean(errors[key])}
                                onChange={(e) => setData(key, e.target.value)}
                            />
                            {errors[key] ? (
                                <p className="err mt-1">{errors[key]}</p>
                            ) : null}
                        </div>
                    ))}
                </section>

                <section className="card">
                    <h2>Tax included in prices</h2>
                    {(
                        [
                            ['tax_dine_in', 'Eating in, and alcohol'],
                            ['tax_takeout', 'Takeout'],
                        ] as const
                    ).map(([key, label]) => (
                        <div key={key}>
                            <div className="row">
                                <label htmlFor={`set-${key}`}>{label}</label>
                                <span className="pct">
                                    <input
                                        id={`set-${key}`}
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={data[key]}
                                        aria-invalid={Boolean(errors[key])}
                                        onChange={(e) =>
                                            setData(
                                                key,
                                                e.target.value === ''
                                                    ? ''
                                                    : Number(e.target.value),
                                            )
                                        }
                                    />
                                    %
                                </span>
                            </div>
                            {errors[key] ? (
                                <p className="err">{errors[key]}</p>
                            ) : null}
                        </div>
                    ))}
                </section>

                <section className="card">
                    <h2>Printing</h2>
                    <div className="row">
                        <span>Paper width</span>
                        <div className="seg">
                            {([58, 80] as const).map((width) => (
                                <button
                                    key={width}
                                    type="button"
                                    className={clsx(
                                        data.paper_width === width && 'on',
                                    )}
                                    aria-pressed={data.paper_width === width}
                                    onClick={() =>
                                        setData('paper_width', width)
                                    }
                                >
                                    {width} mm
                                </button>
                            ))}
                        </div>
                    </div>
                    {SWITCHES.map(([key, label]) => (
                        <label key={key} className="row">
                            <span>{label}</span>
                            <input
                                type="checkbox"
                                role="switch"
                                className="sw"
                                checked={data[key]}
                                onChange={(e) => setData(key, e.target.checked)}
                            />
                        </label>
                    ))}
                </section>

                <section className="card">
                    <h2>Logo</h2>
                    <ImageUploadField
                        id="logo"
                        label="Logo"
                        hint="Shown in the admin and on the sign-in page. PNG or SVG with a transparent background works best."
                        accept="image/*"
                        preview={logoPreview ?? configuration.logo}
                        fileName={data.logo?.name}
                        imageClassName="max-h-full max-w-full"
                        onChange={(file) => setData('logo', file)}
                        error={errors.logo}
                    />
                </section>
            </div>

            <aside>
                <section className="card">
                    <h2>Preview</h2>
                    <div className="slot">
                        <Ticket slip={sample} settings={draft} />
                    </div>
                    {canEdit ? (
                        <button
                            type="submit"
                            className="btn go wide"
                            disabled={!isDirty || processing}
                        >
                            Save settings
                        </button>
                    ) : null}
                </section>
            </aside>
        </form>
    );
}

/** A preview URL for a picked file, released when it changes. */
function useObjectUrl(file: File | null): string | null {
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            return;
        }

        const next = URL.createObjectURL(file);
        // Set from the effect so the URL is created and revoked together.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUrl(next);

        return () => {
            URL.revokeObjectURL(next);
            setUrl(null);
        };
    }, [file]);

    return url;
}
