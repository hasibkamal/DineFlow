<?php

namespace App\Modules\Notification\Mail;

use App\Models\User;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Branded password reset email.
 */
class ResetPasswordEmail extends Mailable
{
    public function __construct(
        public User $user,
        public string $url,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: __('Reset your password'));
    }

    public function content(): Content
    {
        return new Content(
            view: 'notification::emails.reset-password',
            with: [
                'url' => $this->url,
                'name' => $this->user->name,
                'email' => $this->user->getEmailForPasswordReset(),
                'count' => config('auth.passwords.'.config('auth.defaults.passwords').'.expire'),
                'logoPath' => public_path('images/Website.png'),
            ],
        );
    }
}
