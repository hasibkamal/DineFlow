<?php

namespace App\Modules\CMS\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ConfigurationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'restaurant_name' => $this->restaurant_name,
            'logo' => $this->logo ? Storage::url($this->logo) : null,
            'registration_number' => $this->registration_number,
            'receipt_footer' => $this->receipt_footer,
            'receipt_credit' => $this->receipt_credit,
            'tax_dine_in' => $this->tax_dine_in,
            'tax_takeout' => $this->tax_takeout,
            'paper_width' => $this->paper_width,
            'auto_print_kitchen' => $this->auto_print_kitchen,
            'auto_print_receipt' => $this->auto_print_receipt,
            'kitchen_prices' => $this->kitchen_prices,
            'status' => $this->status,
            'is_archive' => $this->is_archive,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
