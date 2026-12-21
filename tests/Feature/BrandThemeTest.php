<?php

use App\Models\User;
use App\Modules\CMS\Database\Factories\ConfigurationFactory;
use App\Modules\Notification\Mail\ResetPasswordEmail;
use App\Modules\Notification\Mail\VerifyEmail;
use App\Modules\Notification\Mail\WelcomeEmail;

test('pages load the navy brand theme', function () {
    $this->withoutVite();
    ConfigurationFactory::new()->create();

    $this->get(route('login'))
        ->assertOk()
        ->assertSee('data-theme-primary="navy"', false)
        ->assertDontSee('data-theme-primary="amber"', false);
});

test('the error pages use the navy primary ramp', function (string $page) {
    $html = file_get_contents(resource_path("views/errors/{$page}.blade.php"));

    expect($html)->toContain("600: '#01328a'")
        ->and($html)->not->toContain('#f59e0b');
})->with(['403', '404', '423']);

test('branded emails use the logo navy and electric teal, with no orange left', function (Closure $makeMail) {
    $html = $makeMail(User::factory()->admin()->create())->render();

    expect($html)->toContain('#01328a')
        ->and($html)->toContain('#02bdbb')
        ->and($html)->toContain('#037e86')
        ->and($html)->not->toContain('#f7841b')
        ->and($html)->not->toContain('#0d3b7d');
})->with([
    'verify email' => fn (User $user) => new VerifyEmail($user, 'https://example.test/verify', 60),
    'welcome' => fn (User $user) => new WelcomeEmail($user),
    'reset password' => fn (User $user) => new ResetPasswordEmail($user, 'https://example.test/reset'),
]);
