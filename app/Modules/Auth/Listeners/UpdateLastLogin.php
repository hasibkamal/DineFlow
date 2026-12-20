<?php

namespace App\Modules\Auth\Listeners;

use App\Modules\Auth\Events\UserLoggedIn;
use Illuminate\Contracts\Queue\ShouldQueue;

/**
 * Update Last Login Listener.
 *
 * Updates the user's last_login_at timestamp when they log in.
 */
class UpdateLastLogin implements ShouldQueue
{
    /**
     * Handle the event.
     */
    public function handle(UserLoggedIn $event): void
    {
        $event->user->update(['last_login_at' => now()]);
    }
}
