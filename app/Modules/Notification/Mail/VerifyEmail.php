<?php

namespace App\Modules\Notification\Mail;

use App\Models\User;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Branded email asking a new user to verify their email address.
 */
class VerifyEmail extends Mailable
{
    public function __construct(
        public User $user,
        public string $url,
        public int $expiresInMinutes,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: __('Verify your email address'));
    }

    public function content(): Content
    {
        return new Content(
            view: 'notification::emails.verify-email',
            with: [
                'url' => $this->url,
                'name' => $this->user->name,
                'email' => $this->user->getEmailForVerification(),
                'count' => $this->expiresInMinutes,
                'logoPath' => public_path('images/Website.png'),
            ],
        );
    }
}
