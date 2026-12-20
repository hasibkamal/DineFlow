export type ConfigurationStatus = 'active' | 'inactive';

export interface Configuration {
    id: number;
    name: string | null;
    description: string | null;
    logo: string | null;
    favicon: string | null;
    website: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    copyright: string | null;
    facebook: string | null;
    youtube: string | null;
    twitter: string | null;
    instagram: string | null;
    linkedin: string | null;
    pinterest: string | null;
    google_plus: string | null;
    status: ConfigurationStatus | null;
    is_archive: boolean;
    created_by: number | null;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
}

export interface ConfigurationFormData {
    name: string;
    description: string;
    logo: File | null;
    favicon: File | null;
    website: string;
    email: string;
    phone: string;
    address: string;
    copyright: string;
    facebook: string;
    youtube: string;
    twitter: string;
    instagram: string;
    linkedin: string;
    pinterest: string;
    google_plus: string;
    status: ConfigurationStatus;
    is_archive: boolean;
    _method: string;
}
