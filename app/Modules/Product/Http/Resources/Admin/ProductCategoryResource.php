<?php

namespace App\Modules\Product\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ProductCategoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'name_ja' => $this->name_ja,
            'slug' => $this->slug,
            'art' => $this->art,
            'image' => $this->image,
            'image_url' => $this->image ? Storage::url($this->image) : null,
            'sort_order' => $this->sort_order,
            'status' => $this->status,
            'products_count' => $this->whenCounted('products'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
