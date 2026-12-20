<?php

namespace App\Modules\Auth\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Permission resource for API responses.
 *
 * Formats permission data for API clients.
 */
class PermissionResource extends JsonResource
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
            'name' => $this->name,
            'guard_name' => $this->guard_name,
            'module' => $this->module(),
            'roles' => $this->whenLoaded('roles', fn () => RoleResource::collection($this->roles)->resolve()),
            'roles_count' => $this->whenCounted('roles'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }

    /**
     * Derives the permission's module from its dot-notation name (e.g. "product.view" -> "product"),
     * since permissions have no dedicated module column.
     */
    private function module(): string
    {
        return str_contains($this->name, '.') ? strtolower(explode('.', $this->name)[0]) : 'general';
    }
}
