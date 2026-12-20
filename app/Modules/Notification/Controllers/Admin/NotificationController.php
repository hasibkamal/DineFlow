<?php

namespace App\Modules\Notification\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Notification\Enums\NotificationType;
use App\Modules\Notification\Events\SendTestNotification;
use App\Modules\Notification\Http\Requests\Admin\SendTestNotificationRequest;
use App\Modules\Notification\Http\Resources\Admin\NotificationChannelResource;
use App\Modules\Notification\Http\Resources\Admin\NotificationEventResource;
use App\Modules\Notification\Providers\NotificationServiceProvider;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class NotificationController extends Controller
{
    /**
     * Display channel configuration status and the events that trigger notifications.
     */
    public function index(): Response
    {
        $this->authorize('viewAny', NotificationType::class);

        return Inertia::render('Notification/Admin/notifications/Index', [
            'channels' => NotificationChannelResource::collection(NotificationType::cases())->resolve(),
            'events' => NotificationEventResource::collection(NotificationServiceProvider::ADMIN_EVENTS)->resolve(),
        ]);
    }

    /**
     * Send a one-off test message through the chosen channel; a failure is
     * written to the application log and shown in an error toast.
     */
    public function sendTest(SendTestNotificationRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $type = NotificationType::from($data['type']);

        try {
            SendTestNotification::dispatch($type, $data['recipient'], $data['subject'], $data['message']);

            Inertia::flash('toast', ['type' => 'success', 'message' => "{$type->label()} test notification sent."]);
        } catch (Throwable $e) {
            Log::error('Test notification failed', ['error' => $e->getMessage(), 'channel' => $type->value, 'recipient' => $data['recipient'], 'exception' => $e]);

            Inertia::flash('toast', ['type' => 'error', 'message' => "{$type->label()} test notification failed: {$e->getMessage()}"]);
        }

        return back();
    }
}
