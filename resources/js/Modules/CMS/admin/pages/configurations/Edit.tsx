import React from 'react';

import { FormPage } from '@/Core/Admin/components/Form';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { ConfigurationForm } from '@/Modules/CMS/admin/components/configurations/ConfigurationForm';
import type { Configuration } from '@/Modules/CMS/admin/types/configurations/configuration';

export default function ConfigurationEdit({
    configuration,
}: {
    configuration: Configuration;
}) {
    return (
        <FormPage title="Settings" wide>
            <ConfigurationForm configuration={configuration} />
        </FormPage>
    );
}

ConfigurationEdit.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
