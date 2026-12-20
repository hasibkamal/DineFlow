import type { StaffProps } from '../common';

export interface SettingsPageProps extends StaffProps {
    canAccessAdmin: boolean;
}
