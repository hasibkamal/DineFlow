<?php

namespace App\Modules\CMS\Providers;

use App\Modules\CMS\Models\Configuration;
use App\Modules\CMS\Models\Table;
use App\Modules\CMS\Observers\ConfigurationObserver;
use App\Modules\CMS\Policies\ConfigurationPolicy;
use App\Modules\CMS\Policies\TablePolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class CMSServiceProvider extends ServiceProvider
{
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
        // Load module migrations
        $this->loadMigrationsFrom(__DIR__.'/../Database/migrations');

        $this->loadViewsFrom(__DIR__.'/../Resources/views', 'cms');

        // Load module routes
        $this->loadRoutesFrom(__DIR__.'/../Routes/web.php');
        $this->loadRoutesFrom(__DIR__.'/../Routes/admin.php');
        $this->loadRoutesFrom(__DIR__.'/../Routes/api.php');

        Gate::policy(Table::class, TablePolicy::class);
        Gate::policy(Configuration::class, ConfigurationPolicy::class);

        Configuration::observe(ConfigurationObserver::class);
    }
}
