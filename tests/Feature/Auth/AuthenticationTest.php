<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Fortify\Features;

test('login screen can be rendered', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
});

test('already authenticated core users hitting login are redirected to their dashboard', function () {
    $user = User::factory()->core()->create();

    $response = $this->actingAs($user)->get(route('login'));

    $response->assertRedirect(route('admin.dashboard.core'));
});

test('already authenticated company users hitting login are redirected to their profile', function () {
    $user = User::factory()->company()->create();

    $response = $this->actingAs($user)->get(route('login'));

    $response->assertRedirect(route('profile'));
});

test('already authenticated vendor users hitting login are redirected to their profile', function () {
    $user = User::factory()->vendor()->create();

    $response = $this->actingAs($user)->get(route('login'));

    $response->assertRedirect(route('profile'));
});

test('already authenticated customer users hitting login are redirected to their profile', function () {
    $user = User::factory()->customer()->create();

    $response = $this->actingAs($user)->get(route('login'));

    $response->assertRedirect(route('profile'));
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->core()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('admin.dashboard.core'));
});

test('customer users are redirected to their profile after login', function () {
    $user = User::factory()->customer()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('profile'));
});

test('users with two factor enabled are redirected to two factor challenge', function () {
    $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]);

    $user = User::factory()->create();

    $user->forceFill([
        'two_factor_secret' => encrypt('test-secret'),
        'two_factor_recovery_codes' => encrypt(json_encode(['code1', 'code2'])),
        'two_factor_confirmed_at' => now(),
    ])->save();

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect(route('two-factor.login'));
    $response->assertSessionHas('login.id', $user->id);
    $this->assertGuest();
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('logout'));

    $this->assertGuest();
    $response->assertRedirect(route('home'));
});

test('users are rate limited', function () {
    $user = User::factory()->create();

    RateLimiter::increment(md5('login'.implode('|', [$user->email, '127.0.0.1'])), amount: 5);

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $response->assertTooManyRequests();
});
