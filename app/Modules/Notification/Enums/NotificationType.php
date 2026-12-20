<?php

namespace App\Modules\Notification\Enums;

use App\Modules\Notification\Services\EmailNotificationService;
use App\Modules\Notification\Services\SmsNotificationService;
use App\Modules\Notification\Services\WhatsAppNotificationService;

/**
 * Delivery channels a notification can be sent through.
 */
enum NotificationType: string
{
    case Email = 'email';
    case Sms = 'sms';
    case WhatsApp = 'whatsapp';

    public function label(): string
    {
        return match ($this) {
            self::Email => 'Email',
            self::Sms => 'SMS',
            self::WhatsApp => 'WhatsApp',
        };
    }

    /**
     * The service that delivers messages for this channel.
     */
    public function service(): EmailNotificationService|SmsNotificationService|WhatsAppNotificationService
    {
        return match ($this) {
            self::Email => app(EmailNotificationService::class),
            self::Sms => app(SmsNotificationService::class),
            self::WhatsApp => app(WhatsAppNotificationService::class),
        };
    }
}
