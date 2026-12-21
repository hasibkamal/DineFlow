<?php

namespace App\Modules\Auth\DTOs;

use App\Modules\User\Enums\UserType;

readonly class RoleDTO
{
    /**
     * @param  ?array<int, int>  $permissions  Null when the request didn't submit a permissions
     *                                         list at all (e.g. the name-only create/edit form),
     *                                         so the service knows to leave existing permissions untouched
     *                                         rather than syncing them away to an empty set.
     */
    public function __construct(
        public ?int $id,
        public string $name,
        public string $type,
        public string $guard_name = 'web',
        public ?array $permissions = null,
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            id: $data['id'] ?? null,
            name: $data['name'],
            type: $data['type'] ?? UserType::Staff->value,
            guard_name: $data['guard_name'] ?? 'web',
            permissions: $data['permissions'] ?? null,
        );
    }

    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'type' => $this->type,
            'guard_name' => $this->guard_name,
        ];
    }
}
