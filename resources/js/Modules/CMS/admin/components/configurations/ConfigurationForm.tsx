import { useForm } from '@inertiajs/react';
import React, { useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
    FormCard,
    FormSection,
    SubmitButton,
} from '@/Core/Admin/components/Form';
import { usePermission } from '@/Core/Admin/composables/usePermission';
import type {
    Configuration,
    ConfigurationFormData,
} from '@/Modules/CMS/admin/types/configurations/configuration';
import {
    ImageUploadField,
    NumberField,
    TextareaField,
    TextField,
} from './fields';

interface ConfigurationFormProps {
    configuration: Configuration;
}

const SOCIAL_LINKS = [
    {
        key: 'facebook',
        label: 'Facebook',
        placeholder: 'https://facebook.com/...',
    },
    {
        key: 'youtube',
        label: 'YouTube',
        placeholder: 'https://youtube.com/@...',
    },
    {
        key: 'twitter',
        label: 'Twitter / X',
        placeholder: 'https://twitter.com/...',
    },
    {
        key: 'instagram',
        label: 'Instagram',
        placeholder: 'https://instagram.com/...',
    },
    {
        key: 'linkedin',
        label: 'LinkedIn',
        placeholder: 'https://linkedin.com/company/...',
    },
    {
        key: 'pinterest',
        label: 'Pinterest',
        placeholder: 'https://pinterest.com/...',
    },
    {
        key: 'google_plus',
        label: 'Google+',
        placeholder: 'https://plus.google.com/...',
    },
] as const;

export function ConfigurationForm({ configuration }: ConfigurationFormProps) {
    const { can } = usePermission();
    const { data, setData, post, processing, errors } =
        useForm<ConfigurationFormData>({
            name: configuration.name ?? '',
            description: configuration.description ?? '',
            logo: null,
            favicon: null,
            website: configuration.website ?? '',
            email: configuration.email ?? '',
            phone: configuration.phone ?? '',
            address: configuration.address ?? '',
            copyright: configuration.copyright ?? '',
            facebook: configuration.facebook ?? '',
            youtube: configuration.youtube ?? '',
            twitter: configuration.twitter ?? '',
            instagram: configuration.instagram ?? '',
            linkedin: configuration.linkedin ?? '',
            pinterest: configuration.pinterest ?? '',
            google_plus: configuration.google_plus ?? '',
            status:
                (configuration.status as ConfigurationFormData['status']) ??
                'active',
            is_archive: configuration.is_archive ?? false,
            _method: 'PUT',
        });

    const logoPreview = useMemo(
        () => (data.logo ? URL.createObjectURL(data.logo) : null),
        [data.logo],
    );
    useEffect(() => {
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    const faviconPreview = useMemo(
        () => (data.favicon ? URL.createObjectURL(data.favicon) : null),
        [data.favicon],
    );
    useEffect(() => {
        return () => {
            if (faviconPreview) {
                URL.revokeObjectURL(faviconPreview);
            }
        };
    }, [faviconPreview]);

    const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        post('/admin/cms/configuration', {
            forceFormData: true,
            onSuccess: () =>
                toast.success('Configuration updated successfully.'),
            onError: () => toast.error('Failed to update configuration.'),
        });
    };

    return (
        <FormCard onSubmit={handleSubmit} encType="multipart/form-data">
            <FormSection
                title="Restaurant"
                description="Name, logo and contact details on receipts and the site."
            >
                <TextField
                    id="name"
                    label="Site Name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Website"
                    error={errors.name}
                />

                <TextareaField
                    id="description"
                    label="Description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    rows={5}
                    error={errors.description}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                    <ImageUploadField
                        id="logo"
                        label="Logo"
                        hint="Shown in the site header. PNG or SVG with a transparent background works best."
                        accept="image/*"
                        preview={logoPreview ?? configuration.logo}
                        fileName={data.logo?.name}
                        imageClassName="max-h-full max-w-full"
                        onChange={(file) => setData('logo', file)}
                        error={errors.logo}
                    />

                    <ImageUploadField
                        id="favicon"
                        label="Favicon"
                        hint="Browser tab icon. Square ICO, PNG or SVG, at least 32×32."
                        accept=".ico,image/png,image/svg+xml"
                        preview={faviconPreview ?? configuration.favicon}
                        fileName={data.favicon?.name}
                        imageClassName="size-16"
                        onChange={(file) => setData('favicon', file)}
                        error={errors.favicon}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                        id="website"
                        type="url"
                        label="Website"
                        value={data.website}
                        onChange={(e) => setData('website', e.target.value)}
                        placeholder="https://website.com"
                        error={errors.website}
                    />

                    <TextField
                        id="email"
                        type="email"
                        label="Email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="info@website.com"
                        error={errors.email}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField
                        id="phone"
                        label="Phone"
                        mode="phone"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="+1 800 000 0000"
                        error={errors.phone}
                    />

                    <TextField
                        id="copyright"
                        label="Copyright"
                        value={data.copyright}
                        onChange={(e) => setData('copyright', e.target.value)}
                        placeholder={`© ${new Date().getFullYear()} Website`}
                        error={errors.copyright}
                    />
                </div>

                <TextareaField
                    id="address"
                    label="Address"
                    value={data.address}
                    onChange={(e) => setData('address', e.target.value)}
                    rows={4}
                    error={errors.address}
                />
            </FormSection>

            <FormSection
                title="Social links"
                description="Shown in the site footer and header."
            >
                {SOCIAL_LINKS.map(({ key, label, placeholder }) => (
                    <TextField
                        key={key}
                        id={key}
                        type="url"
                        label={label}
                        value={data[key]}
                        onChange={(e) => setData(key, e.target.value)}
                        placeholder={placeholder}
                        error={errors[key]}
                    />
                ))}
            </FormSection>

            {can('cms.configuration.edit') && (
                <SubmitButton processing={processing}>
                    Save settings
                </SubmitButton>
            )}
        </FormCard>
    );
}
