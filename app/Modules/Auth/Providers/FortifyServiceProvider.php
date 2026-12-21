<?php

namespace App\Modules\Auth\Providers;

use App\Modules\Auth\Controllers\Frontend\LoginController;
use App\Modules\Auth\Controllers\Frontend\PasswordController;
use App\Modules\Auth\Controllers\Frontend\RegisterController;
use App\Modules\Auth\Http\Responses\LoginResponse;
use App\Modules\User\Enums\UserType;
use Illuminate\Auth\Middleware\RedirectIfAuthenticated;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(
            LoginResponseContract::class,
            LoginResponse::class
        );
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
        $this->configureGuestRedirect();
    }

    /**
     * Send already-authenticated users hitting a guest-only route (e.g. GET
     * /login) to their dashboard or profile instead of the login form, mirroring
     * the mapping LoginResponse uses after a fresh login.
     */
    private function configureGuestRedirect(): void
    {
        RedirectIfAuthenticated::redirectUsing(fn (Request $request) => match ($request->user()?->type) {
            UserType::Admin => route('admin.dashboard.core'),
            UserType::Staff => route('cms.tables.index'),
            default => route('profile'),
        });
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(PasswordController::class);
        Fortify::createUsersUsing(RegisterController::class);
        Fortify::authenticateUsing(
            fn (Request $request) => app(LoginController::class)->authenticate($request)
        );
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(function (Request $request) {
            $this->captureIntendedRedirect($request);

            return Inertia::render('auth/Login', [
                'canResetPassword' => Features::enabled(Features::resetPasswords()),
                'canRegister' => Features::enabled(Features::registration()),
                'status' => $request->session()->get('status'),
            ]);
        });

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/ResetPassword', [
            'email' => $request->email,
            'token' => $request->route('token'),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/ForgotPassword', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/VerifyEmail', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(function (Request $request) {
            $this->captureIntendedRedirect($request);

            return Inertia::render('auth/Register');
        });

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/TwoFactorChallenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/ConfirmPassword'));
    }

    /**
     * Store a caller-supplied `redirectUrl` as Laravel's own "intended" session
     * value, so LoginResponse and Fortify's default RegisterResponse — which
     * both already call redirect()->intended() — send the user back there
     * instead of their type-based dashboard. Only same-site relative paths
     * are accepted to avoid an open-redirect vulnerability.
     */
    private function captureIntendedRedirect(Request $request): void
    {
        $redirectUrl = $request->query('redirectUrl');

        if (
            is_string($redirectUrl)
            && str_starts_with($redirectUrl, '/')
            && ! str_starts_with($redirectUrl, '//')
        ) {
            $request->session()->put('url.intended', $redirectUrl);
        }
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });
    }
}
