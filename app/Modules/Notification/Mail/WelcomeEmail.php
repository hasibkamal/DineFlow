<?php

namespace App\Modules\Notification\Mail;

use App\Models\User;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Branded welcome email sent once the user has verified their email address.
 */
class WelcomeEmail extends Mailable
{
    public function __construct(
        public User $user,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: __('Welcome to :app', ['app' => config('app.name')]));
    }

    public function content(): Content
    {
        return new Content(
            view: 'notification::emails.welcome',
            with: [
                'name' => $this->user->name,
                'email' => $this->user->email,
                'url' => route('login'),
                'logoPath' => public_path('images/Website.png'),
            ],
        );
    }
}
