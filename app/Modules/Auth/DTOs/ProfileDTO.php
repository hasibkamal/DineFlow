<?php

namespace App\Modules\Auth\DTOs;

readonly class ProfileDTO
{
    public function __construct(
        public string $name,
        public ?string $designation = null,
        public ?string $alternative_email = null,
        public ?string $alternative_phone = null,
        public ?string $dob = null,
        public ?string $blood_group = null,
        public ?string $address = null,
        public ?string $post_code = null,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            name: $data['name'],
            designation: $data['designation'] ?? null,
            alternative_email: $data['alternative_email'] ?? null,
            alternative_phone: $data['alternative_phone'] ?? null,
            dob: $data['dob'] ?? null,
            blood_group: $data['blood_group'] ?? null,
            address: $data['address'] ?? null,
            post_code: $data['post_code'] ?? null,
        );
    }
}
