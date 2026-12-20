<?php

use App\Models\User;
use App\Modules\Notification\Events\SendTestNotification;
use App\Modules\Notification\Events\SendVerificationNotification;
use App\Modules\Notification\Events\SendWelcomeNotification;
use App\Modules\Notification\Listeners\SendResetPasswordNotificationListener;
use App\Modules\Notification\Listeners\SendTestNotificationListener;
use App\Modules\Notification\Listeners\SendVerificationNotificationListener;
use App\Modules\Notification\Listeners\SendWelcomeNotificationListener;
use App\Modules\Notification\Providers\NotificationServiceProvider;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    Permission::firstOrCreate(['name' => 'notification.view']);
    Permission::firstOrCreate(['name' => 'notification.send']);
});

function createUserWithNotificationPermissions(array $permissions = ['notification.view', 'notification.send']): User
{
    $user = User::factory()->create();

    $role = Role::firstOrCreate(['name' => 'Notification Test Role '.implode(',', $permissions)]);
    $role->syncPermissions($permissions);
    $user->assignRole($role);

    return $user;
}

test('guests are redirected to login when accessing notifications', function () {
    $this->get(route('admin.notifications.index'))->assertRedirect(route('login'));
});

test('users without permission cannot access notifications', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('admin.notifications.index'))->assertForbidden();
});

test('users with permission see channels and events', function () {
    config([
        'inertia.testing.ensure_pages_exist' => false,
        'services.sms.url' => null,
        'services.whatsapp.token' => 'token',
        'services.whatsapp.phone_number_id' => '123',
    ]);

    $this->actingAs(createUserWithNotificationPermissions(['notification.view']));

    $this->get(route('admin.notifications.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Notification/Admin/notifications/Index')
            ->has('channels', 3)
            ->where('channels.1', ['value' => 'sms', 'label' => 'SMS', 'configured' => false])
            ->where('channels.2', ['value' => 'whatsapp', 'label' => 'WhatsApp', 'configured' => true])
            ->has('events', 3)
            ->where('events.0', ['event' => 'SendVerificationNotification', 'label' => 'Verification Email', 'channels' => ['email']])
            ->where('events.1.event', 'SendWelcomeNotification')
            ->where('events.2', ['event' => 'SendResetPasswordNotification', 'label' => 'Reset Password Email', 'channels' => ['email']])
        );
});

test('users without send permission cannot send test notifications', function () {
    $this->actingAs(createUserWithNotificationPermissions(['notification.view']));

    $this->post(route('admin.notifications.test'), [
        'type' => 'email',
        'recipient' => 'someone@example.com',
        'subject' => 'Hello',
        'message' => 'Test',
    ])->assertForbidden();
});

test('test notification validates recipient by channel', function () {
    $this->actingAs(createUserWithNotificationPermissions());

    $this->post(route('admin.notifications.test'), [
        'type' => 'email',
        'recipient' => '+8801700000000',
        'subject' => 'Hello',
        'message' => 'Test',
    ])->assertSessionHasErrors('recipient');

    $this->post(route('admin.notifications.test'), [
        'type' => 'sms',
        'recipient' => 'someone@example.com',
        'subject' => 'Hello',
        'message' => 'Test',
    ])->assertSessionHasErrors('recipient');
});

test('a whatsapp test notification is sent through the cloud api', function () {
    config([
        'services.whatsapp.url' => 'https://graph.example.com/v21.0',
        'services.whatsapp.token' => 'secret-token',
        'services.whatsapp.phone_number_id' => '555',
    ]);
    Http::fake(['graph.example.com/*' => Http::response(['messages' => [['id' => 'wamid']]])]);

    $this->actingAs(createUserWithNotificationPermissions());

    $this->post(route('admin.notifications.test'), [
        'type' => 'whatsapp',
        'recipient' => '8801700000000',
        'subject' => 'Hello',
        'message' => 'Test body',
    ])->assertRedirect()->assertSessionHasNoErrors();

    Http::assertSent(fn (Request $request) => $request->url() === 'https://graph.example.com/v21.0/555/messages'
        && $request->hasHeader('Authorization', 'Bearer secret-token')
        && $request['to'] === '8801700000000'
        && $request['text']['body'] === "*Hello*\nTest body");
});

test('a failing gateway does not error the request', function () {
    config(['services.sms.url' => 'https://sms.example.com/send', 'services.sms.api_key' => 'key']);
    Http::fake(['sms.example.com/*' => Http::response('down', 500)]);

    $this->actingAs(createUserWithNotificationPermissions());

    $this->post(route('admin.notifications.test'), [
        'type' => 'sms',
        'recipient' => '+8801700000000',
        'subject' => 'Hello',
        'message' => 'Test',
    ])->assertRedirect()->assertSessionHasNoErrors();
});

test('a failing mailer shows an error toast and logs the failure', function () {
    Mail::shouldReceive('raw')->once()->andThrow(new RuntimeException('SMTP authentication failed'));
    Log::spy();

    $this->actingAs(createUserWithNotificationPermissions());

    $this->post(route('admin.notifications.test'), [
        'type' => 'email',
        'recipient' => 'someone@example.com',
        'subject' => 'Hello',
        'message' => 'Test',
    ])->assertRedirect()->assertInertiaFlash('toast.type', 'error');

    Log::shouldHaveReceived('error')->once()->with('Test notification failed', Mockery::on(fn (array $context): bool => $context['error'] === 'SMTP authentication failed' && $context['channel'] === 'email' && $context['recipient'] === 'someone@example.com' && $context['exception'] instanceof Throwable));
});

test('notification events are registered with their listeners', function () {
    Event::fake();

    Event::assertListening(SendVerificationNotification::class, SendVerificationNotificationListener::class);
    Event::assertListening(SendWelcomeNotification::class, SendWelcomeNotificationListener::class);
    Event::assertListening(SendTestNotification::class, SendTestNotificationListener::class);
});

test('sending a test notification dispatches the test notification event', function () {
    Event::fake([SendTestNotification::class]);

    $this->actingAs(createUserWithNotificationPermissions());

    $this->post(route('admin.notifications.test'), [
        'type' => 'sms',
        'recipient' => '+8801700000000',
        'subject' => 'Hello',
        'message' => 'Test',
    ])->assertRedirect()->assertSessionHasNoErrors();

    Event::assertDispatched(SendTestNotification::class, fn (SendTestNotification $event) => $event->channel->value === 'sms'
        && $event->recipient === '+8801700000000'
        && $event->subject === 'Hello'
        && $event->message === 'Test');
});

test('notification module listeners run synchronously', function (string $listener) {
    expect(app($listener))->not->toBeInstanceOf(ShouldQueue::class);
})->with([
    SendResetPasswordNotificationListener::class,
    SendVerificationNotificationListener::class,
    SendWelcomeNotificationListener::class,
]);

test('the removed notification events, listeners, emails and templates no longer exist', function (string $name, string $view) {
    expect(class_exists("App\\Modules\\Notification\\Events\\Send{$name}Notification"))->toBeFalse()
        ->and(class_exists("App\\Modules\\Notification\\Listeners\\Send{$name}NotificationListener"))->toBeFalse()
        ->and(class_exists("App\\Modules\\Notification\\Mail\\{$name}Email"))->toBeFalse()
        ->and(view()->exists("notification::emails.{$view}"))->toBeFalse()
        ->and(collect(NotificationServiceProvider::LISTEN)->keys()->map(fn (string $event) => class_basename($event))->all())
        ->not->toContain("Send{$name}Notification");
})->with([
    ['Comparison', 'comparison'],
    ['InquiryResponse', 'inquiry-response'],
    ['OrderConfirmation', 'order-confirmation'],
    ['Quotation', 'quotation'],
    ['RFQQuotation', 'rfq-quotation'],
    ['UserSuspended', 'user-suspended'],
]);

test('only the remaining notification events are registered and listed', function () {
    expect(array_map('class_basename', array_keys(NotificationServiceProvider::LISTEN)))
        ->toBe(['SendVerificationNotification', 'SendWelcomeNotification', 'SendTestNotification', 'SendResetPasswordNotification'])
        ->and(array_map('class_basename', NotificationServiceProvider::ADMIN_EVENTS))
        ->toBe(['SendVerificationNotification', 'SendWelcomeNotification', 'SendResetPasswordNotification']);
});
