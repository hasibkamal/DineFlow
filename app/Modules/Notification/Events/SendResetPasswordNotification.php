<?php

namespace App\Modules\Notification\Events;

use App\Models\User;
use App\Modules\Notification\Enums\NotificationType;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Fired from User::sendPasswordResetNotification() once Fortify's
 * forgot-password route has issued a reset token.
 */
class SendResetPasswordNotification
{
    use Dispatchable;

    public function __construct(
        public User $user,
        public string $token,
    ) {}

    /**
     * Human-readable name shown on the notifications admin page.
     */
    public static function label(): string
    {
        return 'Reset Password Email';
    }

    /**
     * @return array<int, NotificationType>
     */
    public static function channels(): array
    {
        return [NotificationType::Email];
    }
}
