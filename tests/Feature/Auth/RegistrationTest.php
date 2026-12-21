<?php

use App\Models\User;
use App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder;
use App\Modules\Notification\Events\SendVerificationNotification;
use App\Modules\Notification\Events\SendWelcomeNotification;
use App\Modules\Notification\Mail\VerifyEmail;
use App\Modules\Notification\Mail\WelcomeEmail;
use App\Modules\User\Enums\UserStatus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
    Http::fake();
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'phone' => '+8801700000001',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect('/profile');

    $user = User::where('email', 'test@example.com')->first();
    expect($user->type->value)->toBe('staff');
    expect($user->profile->status)->toBe(UserStatus::Pending);
    expect($user->roles)->toBeEmpty();
});

test('users can register with a phone number', function () {
    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'phone@example.com',
        'phone' => '+8801700000000',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $this->assertDatabaseHas('users', [
        'email' => 'phone@example.com',
        'phone' => '+8801700000000',
    ]);
});

test('the registration screen no longer offers company or vendor pickers', function () {
    $this->get(route('register'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('auth/Register', false)
            ->missing('companies')
            ->missing('vendors'));
});

test('registration rejects every account type but staff', function (string $type) {
    $response = $this->from(route('register'))->post(route('register.store'), [
        'name' => 'Business User',
        'email' => "{$type}-user@example.com",
        'phone' => '+8801700000002',
        'password' => 'password',
        'password_confirmation' => 'password',
        'type' => $type,
    ]);

    $response->assertRedirect(route('register'));
    $response->assertSessionHasErrors('type');
    $this->assertGuest();
})->with(['admin', 'customer', 'company', 'vendor']);

test('registration ignores submitted company_id and vendor_id', function () {
    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'stray-ids@example.com',
        'phone' => '+8801700000003',
        'password' => 'password',
        'password_confirmation' => 'password',
        'company_id' => 99,
        'vendor_id' => 98,
    ]);

    $this->assertAuthenticated();

    $profile = User::where('email', 'stray-ids@example.com')->first()->profile;
    expect($profile)->not->toBeNull()
        ->and($profile->getAttributes())->not->toHaveKeys(['company_id', 'vendor_id', 'customer_id']);
});

test('phone is required to register', function () {
    $response = $this->from(route('register'))->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'no-phone@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertRedirect(route('register'));
    $response->assertSessionHasErrors('phone');
    $this->assertGuest();
});

test('registration dispatches the send verification notification event for an unverified user', function () {
    Event::fake([SendVerificationNotification::class]);

    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'verify@example.com',
        'phone' => '+8801700000004',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    Event::assertDispatchedTimes(SendVerificationNotification::class, 1);
    expect(User::where('email', 'verify@example.com')->first()->hasVerifiedEmail())->toBeFalse();
});

test('new users receive a single branded verification email with a signed link', function () {
    Mail::fake();

    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'verify@example.com',
        'phone' => '+8801700000005',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    Mail::assertSent(VerifyEmail::class, 1);
    Mail::assertSent(VerifyEmail::class, function (VerifyEmail $mail) {
        $html = $mail->render();

        $mail->assertHasSubject('Verify your email address');

        expect($mail->hasTo('verify@example.com'))->toBeTrue()
            ->and($mail->content()->view)->toBe('notification::emails.verify-email')
            ->and(URL::hasValidSignature(Request::create($mail->url)))->toBeTrue()
            ->and($html)->toContain('src="data:image/png;base64,')
            ->and($html)->toContain(e($mail->url))
            ->and($html)->toContain(e('Hi Test User,'))
            ->and($html)->toContain('This link expires in 60 minutes.');

        return true;
    });
});

test('the verification link from the email verifies the user', function () {
    Mail::fake();

    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'verify@example.com',
        'phone' => '+8801700000006',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::where('email', 'verify@example.com')->first();

    Mail::assertSent(VerifyEmail::class, function (VerifyEmail $mail) {
        $this->get($mail->url);

        return true;
    });

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

test('registering does not send the welcome email before the email is verified', function () {
    Mail::fake();

    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'verify@example.com',
        'phone' => '+8801700000007',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    Mail::assertNotSent(WelcomeEmail::class);
});

test('verifying the email dispatches the send welcome notification event', function () {
    $user = User::factory()->unverified()->create();

    Event::fake([SendWelcomeNotification::class]);

    $this->actingAs($user)->get(URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(60),
        ['id' => $user->id, 'hash' => sha1($user->email)],
    ));

    Event::assertDispatched(SendWelcomeNotification::class, fn (SendWelcomeNotification $event) => $event->user->is($user));
});

test('verifying the email sends the branded welcome email', function () {
    Mail::fake();

    $user = User::factory()->unverified()->create(['name' => 'Test User']);

    $this->actingAs($user)->get(URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(60),
        ['id' => $user->id, 'hash' => sha1($user->email)],
    ));

    Mail::assertSent(WelcomeEmail::class, 1);
    Mail::assertSent(WelcomeEmail::class, function (WelcomeEmail $mail) use ($user) {
        $html = $mail->render();

        $mail->assertHasSubject('Welcome to '.config('app.name'));

        expect($mail->hasTo($user->email))->toBeTrue()
            ->and($mail->content()->view)->toBe('notification::emails.welcome')
            ->and($html)->toContain('src="data:image/png;base64,')
            ->and($html)->toContain(e('Hi Test User,'))
            ->and($html)->toContain(e(route('login')));

        return true;
    });
});
