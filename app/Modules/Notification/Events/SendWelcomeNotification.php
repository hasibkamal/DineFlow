<?php

namespace App\Modules\Notification\Events;

use App\Models\User;
use App\Modules\Notification\Enums\NotificationType;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Fired when Laravel's built-in Verified event fires, i.e. once the user has
 * clicked the link in their verification email.
 */
class SendWelcomeNotification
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
        return 'Welcome Email';
    }

    /**
     * @return array<int, NotificationType>
     */
    public static function channels(): array
    {
        return [NotificationType::Email];
    }
}
