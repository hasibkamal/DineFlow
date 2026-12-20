<?php

namespace App\Modules\Product\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'name' => $this->name,
            'name_ja' => $this->name_ja,
            'slug' => $this->slug,
            'price' => $this->price,
            'sort_order' => $this->sort_order,
            'is_archive' => $this->is_archive,
            'status' => $this->status,
            'category' => $this->whenLoaded('category', fn () => (new ProductCategoryResource($this->category))->resolve()),
            'image' => $this->image,
            'art' => $this->art,
            'image_url' => $this->image ? Storage::url($this->image) : null,
            'created_by' => $this->created_by,
            'updated_by' => $this->updated_by,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
