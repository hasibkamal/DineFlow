<?php

namespace App\Modules\Notification\Http\Resources\Admin;

use App\Modules\Notification\Enums\NotificationType;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin NotificationType
 */
class NotificationChannelResource extends JsonResource
{
    /**
     * @return array{value: string, label: string, configured: bool}
     */
    public function toArray(Request $request): array
    {
        return [
            'value' => $this->resource->value,
            'label' => $this->resource->label(),
            'configured' => $this->resource->service()->isConfigured(),
        ];
    }
}
