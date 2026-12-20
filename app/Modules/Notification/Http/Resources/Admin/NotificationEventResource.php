<?php

namespace App\Modules\Notification\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Wraps a notification event class name (not an instance).
 *
 * @property class-string $resource
 */
class NotificationEventResource extends JsonResource
{
    /**
     * @return array{event: string, label: string, channels: array<int, string>}
     */
    public function toArray(Request $request): array
    {
        return [
            'event' => class_basename($this->resource),
            'label' => $this->resource::label(),
            'channels' => array_column($this->resource::channels(), 'value'),
        ];
    }
}
