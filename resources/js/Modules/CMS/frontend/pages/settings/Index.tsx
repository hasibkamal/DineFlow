import { Head } from '@inertiajs/react';

import { SettingsView } from '@/Modules/CMS/frontend/components/settings/SettingsView';
import { StaffShell } from '@/Modules/CMS/frontend/components/StaffShell';
import { useSettingsPage } from '@/Modules/CMS/frontend/composables/settings/useSettingsPage';
import type { SettingsPageProps } from '@/Modules/CMS/frontend/types/settings/settings';

export default function SettingsIndex(props: SettingsPageProps) {
    const app = useSettingsPage(props);

    return (
        <>
            <Head title={app.t('settings')} />

            <StaffShell app={app} view="settings">
                <SettingsView app={app} />
            </StaffShell>
        </>
    );
}
