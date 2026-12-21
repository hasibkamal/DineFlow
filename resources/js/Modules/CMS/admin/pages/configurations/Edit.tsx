import { Head } from '@inertiajs/react';
import type React from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';
import { ConfigurationForm } from '@/Modules/CMS/admin/components/configurations/ConfigurationForm';
import type { Configuration } from '@/Modules/CMS/admin/types/configurations/configuration';

export default function ConfigurationEdit({
    configuration,
}: {
    configuration: Configuration;
}) {
    return (
        <>
            <Head title="Settings" />
            <div className="transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <ConfigurationForm configuration={configuration} />
            </div>
        </>
    );
}

ConfigurationEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
