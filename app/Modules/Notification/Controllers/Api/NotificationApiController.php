<?php

namespace App\Modules\Notification\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Notification\Enums\NotificationType;
use App\Modules\Notification\Http\Resources\Admin\NotificationChannelResource;
use Illuminate\Http\JsonResponse;

class NotificationApiController extends Controller
{
    /**
     * List notification channels and whether each one is configured.
     */
    public function channels(): JsonResponse
    {
        $this->authorize('viewAny', NotificationType::class);

        return response()->json(NotificationChannelResource::collection(NotificationType::cases()));
    }
}
