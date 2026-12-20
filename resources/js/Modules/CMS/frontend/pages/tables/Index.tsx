import { Head } from '@inertiajs/react';

import { CancelDialog } from '@/Modules/CMS/frontend/components/orders/CancelDialog';
import { TicketFlow } from '@/Modules/CMS/frontend/components/orders/TicketFlow';
import { StaffShell } from '@/Modules/CMS/frontend/components/StaffShell';
import { NoteDialog } from '@/Modules/CMS/frontend/components/tables/NoteDialog';
import { OrderView } from '@/Modules/CMS/frontend/components/tables/OrderView';
import { TablesView } from '@/Modules/CMS/frontend/components/tables/TablesView';
import { useTablesPage } from '@/Modules/CMS/frontend/composables/tables/useTablesPage';
import type { TablesPageProps } from '@/Modules/CMS/frontend/types/tables/table';

export default function TablesIndex(props: TablesPageProps) {
    const app = useTablesPage(props);

    return (
        <>
            <Head
                title={
                    app.view === 'order' ? app.tname(app.cur) : app.t('tables')
                }
            />

            <StaffShell
                app={app}
                view={app.view}
                modal={app.modal}
                dialogs={
                    <>
                        <NoteDialog app={app} />
                        <CancelDialog app={app} />
                        <TicketFlow app={app} />
                    </>
                }
            >
                {app.view === 'order' ? (
                    <OrderView app={app} />
                ) : (
                    <TablesView app={app} />
                )}
            </StaffShell>
        </>
    );
}
