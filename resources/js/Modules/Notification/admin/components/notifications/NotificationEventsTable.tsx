import { Badge, Card } from '@/Core/Admin/components';

import type {
    NotificationChannel,
    NotificationEvent,
} from '../../types/notifications/notifications';

interface NotificationEventsTableProps {
    events: NotificationEvent[];
    channels: NotificationChannel[];
}

export function NotificationEventsTable({
    events,
    channels,
}: NotificationEventsTableProps) {
    return (
        <Card className="overflow-hidden">
            <div className="border-b border-gray-200 px-4 py-3">
                <h2 className="font-medium text-gray-800">Events</h2>
                <p className="text-xs text-gray-500">
                    Events that trigger notifications and the channels they are
                    delivered through.
                </p>
            </div>
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                    <tr>
                        <th className="px-4 py-2 font-medium">Event</th>
                        <th className="px-4 py-2 font-medium">Channels</th>
                    </tr>
                </thead>
                <tbody>
                    {events.map((event) => (
                        <tr
                            key={event.event}
                            className="border-t border-gray-100"
                        >
                            <td className="px-4 py-3 text-gray-800">
                                {event.label}
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex flex-wrap gap-1.5">
                                    {channels
                                        .filter((channel) =>
                                            event.channels.includes(
                                                channel.value,
                                            ),
                                        )
                                        .map((channel) => (
                                            <Badge
                                                key={channel.value}
                                                variant="outlined"
                                                color={
                                                    channel.configured
                                                        ? 'primary'
                                                        : 'neutral'
                                                }
                                            >
                                                {channel.label}
                                            </Badge>
                                        ))}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Card>
    );
}
