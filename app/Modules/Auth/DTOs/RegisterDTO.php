<?php

namespace App\Modules\Auth\DTOs;

use App\Modules\User\Enums\UserType;

readonly class RegisterDTO
{
    public function __construct(
        public string $name,
        public string $email,
        public string $password,
        public string $type = UserType::Customer->value,
        public ?string $phone = null,
        public ?int $company_id = null,
        public ?int $vendor_id = null,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            name: $data['name'],
            email: $data['email'],
            password: $data['password'],
            type: $data['type'] ?? UserType::Customer->value,
            phone: $data['phone'] ?? null,
            company_id: $data['company_id'] ?? null,
            vendor_id: $data['vendor_id'] ?? null,
        );
    }
}
