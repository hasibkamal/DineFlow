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
            'name' => $this->name,
            'description' => $this->description,
            'logo' => $this->logo ? Storage::url($this->logo) : null,
            'favicon' => $this->favicon ? Storage::url($this->favicon) : null,
            'website' => $this->website,
            'email' => $this->email,
            'phone' => $this->phone,
            'address' => $this->address,
            'copyright' => $this->copyright,
            'social_links' => $this->socialLinks(),
            'facebook' => $this->facebook,
            'youtube' => $this->youtube,
            'twitter' => $this->twitter,
            'instagram' => $this->instagram,
            'linkedin' => $this->linkedin,
            'pinterest' => $this->pinterest,
            'google_plus' => $this->google_plus,
            'status' => $this->status,
            'is_archive' => $this->is_archive,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
