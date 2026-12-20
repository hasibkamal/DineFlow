<?php

namespace App\Modules\Notification\Enums;

/**
 * Notification module permissions.
 */
enum NotificationPermission: string
{
    case NotificationView = 'notification.view';
    case NotificationSend = 'notification.send';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
