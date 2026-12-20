<?php

namespace App\Modules\Auth\DTOs;

readonly class PermissionDTO
{
    public function __construct(
        public ?int $id,
        public string $name,
        public string $guard_name = 'web',
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            id: $data['id'] ?? null,
            name: $data['name'],
            guard_name: $data['guard_name'] ?? 'web',
        );
    }

    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'guard_name' => $this->guard_name,
        ];
    }
}
