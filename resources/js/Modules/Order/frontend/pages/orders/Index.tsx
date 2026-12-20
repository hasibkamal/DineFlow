import { Head } from '@inertiajs/react';

import { CancelDialog } from '@/Modules/CMS/frontend/components/orders/CancelDialog';
import { TicketFlow } from '@/Modules/CMS/frontend/components/orders/TicketFlow';
import { StaffShell } from '@/Modules/CMS/frontend/components/StaffShell';
import type { OrdersPageProps } from '@/Modules/CMS/frontend/types/orders/order';
import { HistoryView } from '@/Modules/Order/frontend/components/orders/HistoryView';
import { useOrdersPage } from '@/Modules/Order/frontend/composables/orders/useOrdersPage';

export default function OrdersIndex(props: OrdersPageProps) {
    const app = useOrdersPage(props);

    return (
        <>
            <Head title={app.t('history')} />

            <StaffShell
                app={app}
                view="history"
                modal={app.modal}
                dialogs={
                    <>
                        <CancelDialog app={app} />
                        <TicketFlow app={app} />
                    </>
                }
            >
                <HistoryView app={app} />
            </StaffShell>
        </>
    );
}
