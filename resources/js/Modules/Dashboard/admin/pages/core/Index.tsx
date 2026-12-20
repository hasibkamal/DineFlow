import { Head } from '@inertiajs/react';
import React from 'react';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { BestSellers } from '../../components/core/BestSellers';
import { HappeningNow } from '../../components/core/HappeningNow';
import { LastDays } from '../../components/core/LastDays';
import { MenuSummary } from '../../components/core/MenuSummary';
import { SalesByHour } from '../../components/core/SalesByHour';
import { SalesHero } from '../../components/core/SalesHero';
import { TablesNow } from '../../components/core/TablesNow';
import type { CoreDashboardData } from '../../types/dashboard';

interface CoreDashboardProps {
    dashboard: CoreDashboardData;
}

export default function CoreDashboard({ dashboard }: CoreDashboardProps) {
    const { sales } = dashboard;
    const today = new Date().toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <>
            <Head title="Dashboard" />
            <div className="px-(--margin-x) pb-8">
                <p className="mb-4 text-[15px] text-[#58636F]">{today}</p>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <SalesHero sales={sales} />
                    <HappeningNow now={sales.now} />
                    <TablesNow tables={sales.tables} />
                    <SalesByHour hours={sales.hours} />
                    <BestSellers best={sales.best} />
                    <LastDays days={sales.days} />
                    <MenuSummary dashboard={dashboard} />
                </div>
            </div>
        </>
    );
}

CoreDashboard.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
