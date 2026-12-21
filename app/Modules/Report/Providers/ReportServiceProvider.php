<?php

namespace App\Modules\Report\Providers;

use App\Modules\Report\Policies\ReportPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class ReportServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../Database/migrations');
        $this->loadRoutesFrom(__DIR__.'/../Routes/admin.php');

        // Reports have no Eloquent model to key a policy off of, so they are Gate abilities.
        Gate::define('viewSales', [ReportPolicy::class, 'viewSales']);
        Gate::define('closeDay', [ReportPolicy::class, 'closeDay']);
    }
}
