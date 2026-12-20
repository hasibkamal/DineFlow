<?php

namespace App\Modules\Order\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'tracking_number' => $this->tracking_number,
            'user_id' => $this->user_id,
            'user' => $this->whenLoaded('user', fn () => $this->user ? [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
            ] : null),
            'order_type' => $this->order_type,
            'table_number' => $this->table_number,
            'total_amount' => $this->total_amount,
            'paid_amount' => $this->paid_amount,
            'payment_method' => $this->payment_method,
            'card_amount' => $this->card_amount,
            'cash_amount' => $this->cash_amount,
            'paypay_amount' => $this->paypay_amount,
            'payment_status' => $this->payment_status,
            'order_status' => $this->order_status,
            'cancel_reason' => $this->cancel_reason,
            'order_date' => $this->order_date?->toIso8601String(),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'print_request' => $this->print_request,
            'items_count' => $this->whenCounted('items'),
            'items_quantity' => $this->when(array_key_exists('items_quantity', $this->resource->getAttributes()), fn (): int => (int) $this->resource->getAttribute('items_quantity')),
            'rounds' => $this->whenLoaded('rounds', fn () => OrderRoundResource::collection($this->rounds)->resolve()),
            'items' => $this->whenLoaded('items', fn () => OrderItemResource::collection($this->items)->resolve()),
            'is_archive' => $this->is_archive,
            'created_by' => $this->created_by,
            'updated_by' => $this->updated_by,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
