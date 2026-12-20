<?php

namespace App\Modules\CMS\DTOs;

readonly class ConfigurationDTO
{
    public function __construct(
        public ?string $name = null,
        public ?string $description = null,
        public ?string $logo = null,
        public ?string $favicon = null,
        public ?string $website = null,
        public ?string $email = null,
        public ?string $phone = null,
        public ?string $address = null,
        public ?string $copyright = null,
        public ?string $facebook = null,
        public ?string $youtube = null,
        public ?string $twitter = null,
        public ?string $instagram = null,
        public ?string $linkedin = null,
        public ?string $pinterest = null,
        public ?string $google_plus = null,
        public ?string $status = null,
        public bool $is_archive = false,
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            name: $data['name'] ?? null,
            description: $data['description'] ?? null,
            logo: $data['logo'] ?? null,
            favicon: $data['favicon'] ?? null,
            website: $data['website'] ?? null,
            email: $data['email'] ?? null,
            phone: $data['phone'] ?? null,
            address: $data['address'] ?? null,
            copyright: $data['copyright'] ?? null,
            facebook: $data['facebook'] ?? null,
            youtube: $data['youtube'] ?? null,
            twitter: $data['twitter'] ?? null,
            instagram: $data['instagram'] ?? null,
            linkedin: $data['linkedin'] ?? null,
            pinterest: $data['pinterest'] ?? null,
            google_plus: $data['google_plus'] ?? null,
            status: $data['status'] ?? null,
            is_archive: $data['is_archive'] ?? false,
        );
    }

    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'description' => $this->description,
            'logo' => $this->logo,
            'favicon' => $this->favicon,
            'website' => $this->website,
            'email' => $this->email,
            'phone' => $this->phone,
            'address' => $this->address,
            'copyright' => $this->copyright,
            'facebook' => $this->facebook,
            'youtube' => $this->youtube,
            'twitter' => $this->twitter,
            'instagram' => $this->instagram,
            'linkedin' => $this->linkedin,
            'pinterest' => $this->pinterest,
            'google_plus' => $this->google_plus,
            'status' => $this->status,
            'is_archive' => $this->is_archive,
        ];
    }
}
