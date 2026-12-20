<?php

namespace App\Modules\User\Http\Resources\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // index() resolves from `users` (eager-loading `profile`); show/edit
        // still resolve from `user_profiles` (eager-loading `user`). Normalize
        // both shapes to the same $user/$profile pair before building the array.
        [$user, $profile] = $this->resource instanceof User
            ? [$this->resource, $this->resource->profile]
            : [$this->resource->user, $this->resource];

        return [
            'id' => $profile?->id,
            'user_id' => $profile?->user_id ?? $user?->id,

            // From users table
            'name' => $user?->name,
            'email' => $user?->email,
            'phone' => $user?->phone,
            'user_type' => $user?->type,
            'roles' => $user?->roles->pluck('name')->values() ?? [],

            // Identity
            'designation' => $profile?->designation,
            'code' => $profile?->code,
            'photo' => $profile?->photo ? asset('storage/'.$profile->photo) : null,

            // Contact
            'alternative_email' => $profile?->alternative_email,
            'alternative_phone' => $profile?->alternative_phone,

            // Personal
            'dob' => $profile?->dob?->toDateString(),
            'blood_group' => $profile?->blood_group,

            // Documents
            'nid' => $profile?->nid,
            'passport' => $profile?->passport,
            'birth_certificate' => $profile?->birth_certificate,
            'tin' => $profile?->tin,

            // Address
            'address' => $profile?->address,
            'post_code' => $profile?->post_code,
            'country' => $profile?->country,
            'division' => $profile?->division,
            'city' => $profile?->city,
            'area' => $profile?->area,
            'zone' => $profile?->zone,

            // Preferences
            'preferred_language' => $profile?->preferred_language,

            // Activity
            'last_login_at' => $profile?->last_login_at?->toIso8601String(),
            'last_login_ip' => $profile?->last_login_ip,

            // Audit
            'status' => $profile?->status,
            'is_archive' => (bool) $profile?->is_archive,
            'created_by' => $profile?->created_by,
            'updated_by' => $profile?->updated_by,
            'deleted_by' => $profile?->deleted_by,

            // Timestamps
            'created_at' => $profile?->created_at?->toIso8601String(),
            'updated_at' => $profile?->updated_at?->toIso8601String(),
            'deleted_at' => $profile?->deleted_at?->toIso8601String(),
        ];
    }
}
