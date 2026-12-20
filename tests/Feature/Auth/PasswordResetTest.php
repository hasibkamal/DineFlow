<?php

use App\Models\User;
use App\Modules\Notification\Events\SendResetPasswordNotification;
use App\Modules\Notification\Listeners\SendResetPasswordNotificationListener;
use App\Modules\Notification\Mail\ResetPasswordEmail;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::resetPasswords());
});

test('reset password link screen can be rendered', function () {
    $response = $this->get(route('password.request'));

    $response->assertOk();
});

test('reset password link can be requested', function () {
    Event::fake([SendResetPasswordNotification::class]);

    $user = User::factory()->create();
    Log::spy();

    $this->post(route('password.email'), ['email' => $user->email]);

    Event::assertDispatched(SendResetPasswordNotification::class, fn (SendResetPasswordNotification $event) => $event->user->is($user) && filled($event->token));
});

test('reset password screen can be rendered', function () {
    Event::fake([SendResetPasswordNotification::class]);

    $user = User::factory()->create();
    Log::spy();

    $this->post(route('password.email'), ['email' => $user->email]);

    Event::assertDispatched(SendResetPasswordNotification::class, function (SendResetPasswordNotification $event) {
        $response = $this->get(route('password.reset', $event->token));

        $response->assertOk();

        return true;
    });
});

test('password can be reset with valid token', function () {
    Event::fake([SendResetPasswordNotification::class]);

    $user = User::factory()->create();
    Log::spy();

    $this->post(route('password.email'), ['email' => $user->email]);

    Event::assertDispatched(SendResetPasswordNotification::class, function (SendResetPasswordNotification $event) use ($user) {
        $response = $this->post(route('password.update'), [
            'token' => $event->token,
            'email' => $user->email,
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('login'));

        return true;
    });
});

test('password cannot be reset with invalid token', function () {
    $user = User::factory()->create();

    $response = $this->post(route('password.update'), [
        'token' => 'invalid-token',
        'email' => $user->email,
        'password' => 'newpassword123',
        'password_confirmation' => 'newpassword123',
    ]);

    $response->assertSessionHasErrors('email');
});

test('reset password listener emails the custom template with the embedded Website logo', function () {
    Mail::fake();

    $user = User::factory()->create();

    app(SendResetPasswordNotificationListener::class)->handle(new SendResetPasswordNotification($user, 'test-token'));

    Mail::assertSent(ResetPasswordEmail::class, function (ResetPasswordEmail $mail) use ($user) {
        $html = $mail->render();

        expect($mail->hasTo($user->email))->toBeTrue()
            ->and($mail->content()->view)->toBe('notification::emails.reset-password')
            ->and($html)->toContain('src="data:image/png;base64,')
            ->and($html)->toContain(e(route('password.reset', ['token' => 'test-token', 'email' => $user->email])))
            ->and($html)->toContain(e("Hi {$user->name},"))
            ->and($html)->toContain($user->email)
            ->and($html)->toContain('This link expires in 60 minutes.');

        $mail->assertHasSubject('Reset your password');

        return true;
    });
});

test('reset password listener logs and rethrows when email is not configured', function () {
    Mail::fake();
    config(['mail.from.address' => null]);

    $user = User::factory()->create();
    Log::spy();

    expect(fn () => app(SendResetPasswordNotificationListener::class)->handle(new SendResetPasswordNotification($user, 'test-token')))
        ->toThrow(RuntimeException::class, 'Email channel is not configured.');

    Mail::assertNothingSent();
    Log::shouldHaveReceived('error')->once()->with('Reset password email failed', Mockery::on(fn (array $context): bool => $context['error'] === 'Email channel is not configured.' && $context['recipient'] === $user->email && $context['exception'] instanceof Throwable));
});

test('reset password listener is registered and runs synchronously', function () {
    Event::fake();

    Event::assertListening(SendResetPasswordNotification::class, SendResetPasswordNotificationListener::class);
    expect(app(SendResetPasswordNotificationListener::class))->not->toBeInstanceOf(ShouldQueue::class);
});

test('a mail delivery failure fails the forgot password request and is logged', function () {
    config([
        'mail.default' => 'smtp',
        'mail.mailers.smtp.host' => '127.0.0.1',
        'mail.mailers.smtp.port' => 1,
    ]);

    $user = User::factory()->create();
    Log::spy();

    $this->post(route('password.email'), ['email' => $user->email])->assertServerError();

    Log::shouldHaveReceived('error')->once()->with('Reset password email failed', Mockery::on(fn (array $context): bool => $context['recipient'] === $user->email));
});
