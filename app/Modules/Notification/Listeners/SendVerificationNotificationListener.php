<?php

namespace App\Modules\Notification\Listeners;

use App\Modules\Notification\Events\SendVerificationNotification;
use App\Modules\Notification\Mail\VerifyEmail;
use App\Modules\Notification\Services\EmailNotificationService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use Throwable;

/**
 * Emails the user a signed link that verifies their email address.
 *
 * Runs synchronously (not queued); a delivery failure, including email not being
 * configured, is written to the application log, not rethrown.
 */
class SendVerificationNotificationListener
{
    public function __construct(
        private EmailNotificationService $emailService,
    ) {}

    /**
     * Skips users who are already verified.
     */
    public function handle(SendVerificationNotification $event): void
    {
        $user = $event->user;

        if ($user->hasVerifiedEmail()) {
            return;
        }

        $recipient = $user->getEmailForVerification();
        $expiresInMinutes = config('auth.verification.expire', 60);

        $verificationUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes($expiresInMinutes),
            ['id' => $user->getKey(), 'hash' => sha1($recipient)],
        );

        try {
            $this->emailService->sendMailable($recipient, new VerifyEmail($user, $verificationUrl, $expiresInMinutes));
        } catch (Throwable $e) {
            Log::error('Verification email failed', ['error' => $e->getMessage(), 'recipient' => $recipient, 'exception' => $e]);
        }
    }
}
