<?php

namespace App\Modules\Notification\Services;

use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Sends text messages through the WhatsApp Cloud API configured in `services.whatsapp`.
 */
class WhatsAppNotificationService
{
    public function isConfigured(): bool
    {
        return filled(config('services.whatsapp.token')) && filled(config('services.whatsapp.phone_number_id'));
    }

    /**
     * The subject is sent as a bold first line, since WhatsApp has no subject field.
     *
     * @throws RuntimeException when the API credentials are missing.
     * @throws RequestException when the API rejects the message.
     */
    public function send(string $recipient, string $subject, string $body): void
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('WhatsApp channel is not configured.');
        }

        Http::withToken(config('services.whatsapp.token'))
            ->timeout(15)
            ->post(rtrim(config('services.whatsapp.url'), '/').'/'.config('services.whatsapp.phone_number_id').'/messages', [
                'messaging_product' => 'whatsapp',
                'to' => $recipient,
                'type' => 'text',
                'text' => ['body' => "*{$subject}*\n{$body}"],
            ])
            ->throw();
    }
}
