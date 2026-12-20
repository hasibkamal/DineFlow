<?php

namespace App\Modules\Dashboard\Providers;

use App\Modules\Dashboard\Policies\DashboardPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class DashboardServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../Routes/admin.php');

        // The dashboard has no Eloquent model to key a policy off of via
        // Gate::policy(), so it is registered as a Gate ability instead.
        Gate::define('viewCoreDashboard', [DashboardPolicy::class, 'viewCore']);
    }
}
