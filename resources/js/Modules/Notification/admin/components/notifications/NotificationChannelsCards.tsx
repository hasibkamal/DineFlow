import { Mail, MessageCircle, Smartphone } from 'lucide-react';
import type { ElementType } from 'react';

import { Badge, Card } from '@/Core/Admin/components';

import type {
    NotificationChannel,
    NotificationTypeValue,
} from '../../types/notifications/notifications';

const CHANNEL_ICONS: Record<NotificationTypeValue, ElementType> = {
    email: Mail,
    sms: Smartphone,
    whatsapp: MessageCircle,
};

interface NotificationChannelsCardsProps {
    channels: NotificationChannel[];
}

export function NotificationChannelsCards({
    channels,
}: NotificationChannelsCardsProps) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {channels.map((channel) => {
                const Icon = CHANNEL_ICONS[channel.value];

                return (
                    <Card
                        key={channel.value}
                        className="flex items-center justify-between p-4"
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary-600/10 text-primary-600">
                                <Icon className="size-5" />
                            </div>
                            <p className="font-medium text-gray-800">
                                {channel.label}
                            </p>
                        </div>
                        <Badge
                            variant="soft"
                            color={channel.configured ? 'success' : 'warning'}
                        >
                            {channel.configured
                                ? 'Configured'
                                : 'Not configured'}
                        </Badge>
                    </Card>
                );
            })}
        </div>
    );
}
