<?php

namespace App\Modules\Print\Http\Resources\Admin;

use App\Modules\Print\Models\PrintJob;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PrintJob
 */
class PrintJobResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'round_id' => $this->round_id,
            'kind' => $this->kind->value,
            'kind_label' => $this->kind->label(),
            'copies' => $this->copies,
            'status' => $this->print_status->value,
            'status_label' => $this->print_status->label(),
            'attempts' => $this->attempts,
            'error' => $this->error,
            'created_at' => $this->created_at?->toIso8601String(),
            'printed_at' => $this->printed_at?->toIso8601String(),
        ];
    }
}
