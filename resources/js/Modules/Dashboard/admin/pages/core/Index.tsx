import { Head } from '@inertiajs/react';
import type React from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';
import {
    PeriodFilter,
    useListVisit,
    useNow,
} from '@/Modules/Order/admin/components/orders/DeskGrid';
import { clock, fDate } from '@/Modules/Order/admin/composables/orders/desk';
import { core } from '@/routes/admin/dashboard';

import { BestSellers } from '../../components/core/BestSellers';
import { HappeningNow } from '../../components/core/HappeningNow';
import { LastDays } from '../../components/core/LastDays';
import { OrdersByMonth } from '../../components/core/OrdersByMonth';
import { SalesByHour } from '../../components/core/SalesByHour';
import { SalesHero } from '../../components/core/SalesHero';
import { TablesNow } from '../../components/core/TablesNow';
import { weekday } from '../../composables/dashboard';
import type {
    CoreDashboardData,
    DashboardFilters,
} from '../../types/dashboard';

interface CoreDashboardProps {
    dashboard: CoreDashboardData;
    filters: DashboardFilters;
}

/** The admin dashboard: the period's sales, what is happening now, and sales over time. */
export default function CoreDashboard({
    dashboard,
    filters,
}: CoreDashboardProps) {
    const { sales } = dashboard;
    const now = useNow();
    const stamp = now === null ? null : new Date(now).toISOString();
    const visit = useListVisit(core.url(), {
        period: filters.period,
        from: filters.period === 'custom' ? filters.from : undefined,
        to: filters.period === 'custom' ? filters.to : undefined,
    });
    const vsText =
        sales.compare.days === 1
            ? `last ${weekday(sales.compare.from)}`
            : `the ${sales.compare.days} days before`;
    const vsName = vsText[0].toUpperCase() + vsText.slice(1);

    return (
        <>
            <Head title="Dashboard" />
            <div className="od dash transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                <div className="row1">
                    <p className="today">
                        {stamp ? `${fDate(stamp)}, ${clock(stamp)}` : null}
                    </p>
                    <PeriodFilter filters={filters} onVisit={visit} />
                </div>
                <SalesHero sales={sales} vsText={vsText} />
                <HappeningNow now={sales.now} />
                <TablesNow tables={sales.tables} now={now} />
                <SalesByHour hours={sales.hours} vsName={vsName} />
                <BestSellers best={sales.best} />
                <LastDays days={sales.days} />
                <OrdersByMonth months={sales.months} />
            </div>
        </>
    );
}

CoreDashboard.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
