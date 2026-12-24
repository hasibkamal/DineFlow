import type { Auth } from '@/Core/Shared/types/auth';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            /** Order badge counts for the admin sidebar; null off admin pages. */
            adminCounts?: {
                pending: number;
                cancelRequests: number;
                printRequests: number;
            } | null;
            [key: string]: unknown;
        };
    }
}
