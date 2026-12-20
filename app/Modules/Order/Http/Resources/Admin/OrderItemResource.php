<?php

namespace App\Modules\Order\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class OrderItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'round_id' => $this->round_id,
            'product_id' => $this->product_id,
            'product_name' => $this->product?->name,
            'product_image' => $this->product?->image ? Storage::url($this->product->image) : null,
            'price' => $this->price,
            'quantity' => $this->quantity,
            'subtotal' => $this->subtotal(),
        ];
    }
}
