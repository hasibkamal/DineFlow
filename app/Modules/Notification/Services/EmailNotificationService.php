<?php

namespace App\Modules\Notification\Services;

use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Throwable;

/**
 * Sends notification emails through the application mailer: plain text
 * for ad-hoc messages, or a branded Mailable. Callers record a delivery
 * failure in the application log themselves.
 */
class EmailNotificationService
{
    public function isConfigured(): bool
    {
        return filled(config('mail.default')) && filled(config('mail.from.address'));
    }

    /**
     * @throws RuntimeException when the mailer is not configured.
     * @throws Throwable when the mailer fails to deliver.
     */
    public function send(string $recipient, string $subject, string $body): void
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Email channel is not configured.');
        }

        Mail::raw($body, fn ($message) => $message->to($recipient)->subject($subject));
    }

    /**
     * @throws RuntimeException when the mailer is not configured.
     * @throws Throwable when the mailer fails to deliver.
     */
    public function sendMailable(string $recipient, Mailable $mailable): void
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Email channel is not configured.');
        }

        Mail::to($recipient)->send($mailable);
    }
}
