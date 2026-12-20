<?php

namespace App\Modules\Notification\Events;

use App\Models\User;
use App\Modules\Notification\Enums\NotificationType;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Fired from User::sendEmailVerificationNotification(): once when a user
 * registers (Laravel's built-in Registered listener calls it) and again
 * whenever they ask for a new verification link.
 */
class SendVerificationNotification
{
    use Dispatchable;

    public function __construct(
        public User $user,
    ) {}

    /**
     * Human-readable name shown on the notifications admin page.
     */
    public static function label(): string
    {
        return 'Verification Email';
    }

    /**
     * @return array<int, NotificationType>
     */
    public static function channels(): array
    {
        return [NotificationType::Email];
    }
}
