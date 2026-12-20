import { Head } from '@inertiajs/react';
import React from 'react';

import { usePermission } from '@/Core/Admin/composables/usePermission';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { NotificationChannelsCards } from '../../components/notifications/NotificationChannelsCards';
import { NotificationEventsTable } from '../../components/notifications/NotificationEventsTable';
import { TestNotificationForm } from '../../components/notifications/TestNotificationForm';
import type {
    NotificationChannel,
    NotificationEvent,
} from '../../types/notifications/notifications';

interface AdminNotificationsIndexProps {
    channels: NotificationChannel[];
    events: NotificationEvent[];
}

export default function AdminNotificationsIndex({
    channels,
    events,
}: AdminNotificationsIndexProps) {
    const { can } = usePermission();

    return (
        <>
            <Head title="Notifications" />

            <div className="transition-content w-full pb-5">
                <div className="flex h-full w-full flex-col">
                    <div className="transition-content flex items-center justify-between space-x-4 px-(--margin-x) pt-4">
                        <div className="min-w-0">
                            <h1 className="truncate text-xl font-medium tracking-wide text-gray-800">
                                Notifications
                            </h1>
                            <p className="text-sm text-gray-500">
                                Email, SMS and WhatsApp channels and the events
                                that use them.
                            </p>
                        </div>
                    </div>

                    <div className="transition-content flex grow flex-col gap-4 px-(--margin-x) pt-3">
                        <NotificationChannelsCards channels={channels} />

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <div className="lg:col-span-2">
                                <NotificationEventsTable
                                    events={events}
                                    channels={channels}
                                />
                            </div>
                            {can('notification.send') && (
                                <TestNotificationForm channels={channels} />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

AdminNotificationsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
