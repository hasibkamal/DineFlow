export type User = {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    avatar?: string;
    profile?: {
        photo: string | null;
        dob: string | null;
        address: string | null;
        city: string | null;
        country: string | null;
        [key: string]: unknown;
    } | null;
    type?: 'core' | 'company' | 'vendor' | 'customer';
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
    permissions: string[];
    roles: string[];
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
