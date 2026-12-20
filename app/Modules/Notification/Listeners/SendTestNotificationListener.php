<?php

namespace App\Modules\Notification\Listeners;

use App\Modules\Notification\Events\SendTestNotification;

/**
 * Sends a test message through the chosen channel's service.
 *
 * Runs synchronously (not queued) so a delivery failure reaches the admin
 * controller and is shown to the user straight away.
 */
class SendTestNotificationListener
{
    public function handle(SendTestNotification $event): void
    {
        $event->channel->service()->send($event->recipient, $event->subject, $event->message);
    }
}
