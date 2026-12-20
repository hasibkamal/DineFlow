<?php

namespace App\Modules\Notification\Listeners;

use App\Modules\Notification\Events\SendResetPasswordNotification;
use App\Modules\Notification\Mail\ResetPasswordEmail;
use App\Modules\Notification\Services\EmailNotificationService;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Emails the user a link to reset their password.
 *
 * Runs synchronously (not queued); a delivery failure, including email not being
 * configured, is written to the application log, then rethrown so it surfaces in the
 * forgot-password request.
 */
class SendResetPasswordNotificationListener
{
    public function __construct(
        private EmailNotificationService $emailService,
    ) {}

    public function handle(SendResetPasswordNotification $event): void
    {
        $user = $event->user;
        $recipient = $user->getEmailForPasswordReset();
        $resetUrl = route('password.reset', ['token' => $event->token, 'email' => $recipient]);

        try {
            $this->emailService->sendMailable($recipient, new ResetPasswordEmail($user, $resetUrl));
        } catch (Throwable $e) {
            Log::error('Reset password email failed', ['error' => $e->getMessage(), 'recipient' => $recipient, 'exception' => $e]);

            throw $e;
        }
    }
}
