<?php

namespace App\Modules\Notification\Policies;

use App\Models\User;
use App\Modules\Notification\Enums\NotificationPermission;

class NotificationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(NotificationPermission::NotificationView->value);
    }

    public function send(User $user): bool
    {
        return $user->can(NotificationPermission::NotificationSend->value);
    }
}
