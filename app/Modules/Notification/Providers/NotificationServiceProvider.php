<?php

namespace App\Modules\Notification\Providers;

use App\Modules\Notification\Enums\NotificationType;
use App\Modules\Notification\Events\SendResetPasswordNotification;
use App\Modules\Notification\Events\SendTestNotification;
use App\Modules\Notification\Events\SendVerificationNotification;
use App\Modules\Notification\Events\SendWelcomeNotification;
use App\Modules\Notification\Listeners\SendResetPasswordNotificationListener;
use App\Modules\Notification\Listeners\SendTestNotificationListener;
use App\Modules\Notification\Listeners\SendVerificationNotificationListener;
use App\Modules\Notification\Listeners\SendWelcomeNotificationListener;
use App\Modules\Notification\Policies\NotificationPolicy;
use Illuminate\Auth\Events\Verified;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class NotificationServiceProvider extends ServiceProvider
{
    /**
     * Notification events and the listeners that deliver them.
     *
     * @var array<class-string, array<int, class-string>>
     */
    public const LISTEN = [
        SendVerificationNotification::class => [
            SendVerificationNotificationListener::class,
        ],
        SendWelcomeNotification::class => [
            SendWelcomeNotificationListener::class,
        ],
        SendTestNotification::class => [
            SendTestNotificationListener::class,
        ],
        SendResetPasswordNotification::class => [
            SendResetPasswordNotificationListener::class,
        ],
    ];

    /**
     * Events listed on the notifications admin page.
     *
     * @var array<int, class-string>
     */
    public const ADMIN_EVENTS = [
        SendVerificationNotification::class,
        SendWelcomeNotification::class,
        SendResetPasswordNotification::class,
    ];

    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        // Load module routes
        $this->loadRoutesFrom(__DIR__.'/../Routes/web.php');
        $this->loadRoutesFrom(__DIR__.'/../Routes/api.php');

        // Load module views
        $this->loadViewsFrom(__DIR__.'/../Resources/views', 'notification');

        // Notifications have no Eloquent model, so the policy is keyed off
        // the NotificationType enum: $this->authorize('viewAny', NotificationType::class).
        Gate::policy(NotificationType::class, NotificationPolicy::class);

        // Register events and listeners
        foreach (self::LISTEN as $event => $listeners) {
            foreach ($listeners as $listener) {
                Event::listen($event, $listener);
            }
        }

        // Fortify fires Laravel's Verified event once the user clicks their
        // verification link; hand it to the module as SendWelcomeNotification.
        Event::listen(Verified::class, fn (Verified $event) => SendWelcomeNotification::dispatch($event->user));
    }
}
