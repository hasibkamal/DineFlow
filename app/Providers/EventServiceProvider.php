<?php

namespace App\Providers;

use App\Modules\Auth\Events\RoleAssigned;
use App\Modules\Auth\Events\UserLoggedIn;
use App\Modules\Auth\Listeners\UpdateLastLogin;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    /**
     * The event to listener mappings for the application.
     *
     * @var array<class-string, array<int, class-string>>
     */
    protected $listen = [
        UserLoggedIn::class => [
            UpdateLastLogin::class,
        ],
        RoleAssigned::class => [
            // Add role assignment listeners here
        ],
    ];

    /**
     * The framework's own EventServiceProvider (registered by
     * Application::configure()) already attaches Laravel's built-in
     * Registered => SendEmailVerificationNotification listener; attaching it
     * here as well would email the verification link twice.
     */
    protected function configureEmailVerification(): void
    {
        //
    }

    /**
     * Enable event discovery.
     *
     * @var bool
     */
    protected static $shouldDiscoverEvents = true;
}
