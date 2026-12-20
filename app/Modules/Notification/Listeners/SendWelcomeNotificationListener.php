<?php

namespace App\Modules\Notification\Listeners;

use App\Modules\Notification\Events\SendWelcomeNotification;
use App\Modules\Notification\Mail\WelcomeEmail;
use App\Modules\Notification\Services\EmailNotificationService;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Emails the branded welcome message once the user has verified their email.
 *
 * Runs synchronously (not queued); a delivery failure, including email not being
 * configured, is written to the application log, not rethrown.
 */
class SendWelcomeNotificationListener
{
    public function __construct(
        private EmailNotificationService $emailService,
    ) {}

    public function handle(SendWelcomeNotification $event): void
    {
        $user = $event->user;

        try {
            $this->emailService->sendMailable($user->email, new WelcomeEmail($user));
        } catch (Throwable $e) {
            Log::error('Welcome email failed', ['error' => $e->getMessage(), 'recipient' => $user->email, 'exception' => $e]);
        }
    }
}
