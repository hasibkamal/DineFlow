<?php

namespace App\Modules\Notification\Events;

use App\Modules\Notification\Enums\NotificationType;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Fired from the notifications admin page to send a one-off test message
 * through a single channel.
 */
class SendTestNotification
{
    use Dispatchable;

    public function __construct(
        public NotificationType $channel,
        public string $recipient,
        public string $subject,
        public string $message,
    ) {}
}
