import { router } from '@inertiajs/react';
import { useState } from 'react';

import type { SettingsPageProps } from '../../types/settings/settings';
import { useStaffCore } from '../useStaffCore';

export interface PasswordForm {
    current: string;
    next: string;
    confirm: string;
    errors: Partial<Record<'current_password' | 'password', string>>;
    busy: boolean;
}

const EMPTY_PASSWORD_FORM: PasswordForm = {
    current: '',
    next: '',
    confirm: '',
    errors: {},
    busy: false,
};

/** Language, ticket options, password change and sign out. */
export function useSettingsPage(props: SettingsPageProps) {
    const core = useStaffCore(props);

    const [pw, setPw] = useState<PasswordForm>(EMPTY_PASSWORD_FORM);
    const changePw = () => {
        setPw((f) => ({ ...f, busy: true, errors: {} }));
        router.put(
            '/change-password',
            {
                current_password: pw.current,
                password: pw.next,
                password_confirmation: pw.confirm,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setPw(EMPTY_PASSWORD_FORM);
                    core.say(core.t('pwSaved'));
                },
                onError: (errors) =>
                    setPw((f) => ({ ...f, busy: false, errors })),
            },
        );
    };
    const logout = () => router.post('/logout');

    return {
        ...core,
        canAccessAdmin: props.canAccessAdmin,
        pw,
        setPw,
        changePw,
        logout,
    };
}

export type SettingsApp = ReturnType<typeof useSettingsPage>;
