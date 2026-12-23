<?php

namespace App\Providers;

use App\Modules\Auth\Middleware\ApiAuthenticate;
use App\Modules\Auth\Middleware\PermissionMiddleware;
use App\Modules\Auth\Middleware\RoleMiddleware;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->registerMiddleware();
        $this->registerMigrationMacros();
    }

    /**
     * Configure default behaviors for production-ready applications. Outside production a
     * lazy-loaded relation throws, so N+1 queries are caught in tests and development.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Model::preventLazyLoading(! app()->isProduction());

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Register custom middleware.
     */
    protected function registerMiddleware(): void
    {
        $router = $this->app['router'];

        $router->aliasMiddleware('role', RoleMiddleware::class);
        $router->aliasMiddleware('permission', PermissionMiddleware::class);
        $router->aliasMiddleware('api.authenticate', ApiAuthenticate::class);
    }

    /**
     * Register migration macros for common column definitions.
     */
    protected function registerMigrationMacros(): void
    {
        Blueprint::macro('defaultFields', function (): void {
            /** @var Blueprint $this */
            $this->string('status', 30)->nullable()->index();
            $this->boolean('is_archive')->default(false)->index();
            $this->unsignedInteger('created_by')->nullable()->index();
            $this->unsignedInteger('updated_by')->nullable()->index();
            $this->unsignedInteger('deleted_by')->nullable()->index();
            $this->timestamps();
            $this->softDeletes();
        });

        Blueprint::macro('seoFields', function (): void {
            /** @var Blueprint $this */
            $this->string('seo_meta_title')->nullable();
            $this->text('seo_meta_keywords')->nullable();
            $this->text('seo_meta_description')->nullable();
            $this->string('seo_canonical_url')->nullable();
            $this->string('seo_og_title')->nullable();
            $this->text('seo_og_description')->nullable();
            $this->string('seo_og_image')->nullable();
        });
    }
}
