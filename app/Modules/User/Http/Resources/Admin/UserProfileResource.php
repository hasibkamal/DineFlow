<?php

namespace App\Modules\User\Http\Resources\Admin;

use App\Modules\User\Enums\UserType;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserProfileResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            // UserProfile fields
            'id' => $this->id,
            'user_id' => $this->user_id,
            'customer_id' => $this->customer_id,
            'company_id' => $this->company_id,
            'vendor_id' => $this->vendor_id,

            // Derived from the FK that is set — there is NO `type` column here
            'type' => $this->resolveProfileType(),

            'designation' => $this->designation,
            'code' => $this->code,
            'alternative_email' => $this->alternative_email,
            'alternative_phone' => $this->alternative_phone,
            'dob' => $this->dob?->toDateString(),
            'blood_group' => $this->blood_group,
            'nid' => $this->nid,
            'passport' => $this->passport,
            'birth_certificate' => $this->birth_certificate,
            'tin' => $this->tin,
            'photo' => $this->photo,
            'address' => $this->address,
            'post_code' => $this->post_code,
            'division' => $this->division,
            'city' => $this->city,
            'area' => $this->area,
            'zone' => $this->zone,
            'country' => $this->country,
            'preferred_language' => $this->preferred_language,

            // From users table via relation (always eager-load with ::with('user'))
            'name' => $this->user?->name,
            'email' => $this->user?->email,
            'phone' => $this->user?->phone,
            'user_type' => $this->user?->type,

            // Timestamps
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'deleted_at' => $this->deleted_at?->toIso8601String(),
        ];
    }

    private function resolveProfileType(): UserType
    {
        return match (true) {
            ! is_null($this->customer_id) => UserType::Customer,
            ! is_null($this->company_id) => UserType::Company,
            ! is_null($this->vendor_id) => UserType::Vendor,
            default => UserType::Core,
        };
    }
}
