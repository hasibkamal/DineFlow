<?php

namespace App\Modules\Notification\Services;

use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Sends SMS messages through an HTTP SMS gateway configured in `services.sms`.
 */
class SmsNotificationService
{
    public function isConfigured(): bool
    {
        return filled(config('services.sms.url')) && filled(config('services.sms.api_key'));
    }

    /**
     * SMS has no subject line, so only the body is sent.
     *
     * @throws RuntimeException when the gateway is not configured.
     * @throws RequestException when the gateway rejects the message.
     */
    public function send(string $recipient, string $subject, string $body): void
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('SMS channel is not configured.');
        }

        Http::asForm()
            ->timeout(15)
            ->post(config('services.sms.url'), [
                'api_key' => config('services.sms.api_key'),
                'sender_id' => config('services.sms.sender_id'),
                'to' => $recipient,
                'message' => $body,
            ])
            ->throw();
    }
}
