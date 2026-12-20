<?php

namespace App\Modules\User\DTOs;

readonly class UserProfileDTO
{
    public function __construct(
        public ?int $id,
        public string $user_type,
        public string $name,          // belongs to users table — NOT written to user_profiles
        public string $email,         // belongs to users table
        public ?string $phone,         // belongs to users table
        public string $password,      // belongs to users table
        public ?int $user_id = null,
        public ?int $company_id = null,
        public ?int $vendor_id = null,
        public ?string $status = null,
        public ?string $designation = null,
        public ?string $code = null,
        public ?string $alternative_email = null,
        public ?string $alternative_phone = null,
        public ?string $dob = null,
        public ?string $blood_group = null,
        public ?string $nid = null,
        public ?string $passport = null,
        public ?string $birth_certificate = null,
        public ?string $tin = null,
        public ?string $photo = null,
        public ?string $address = null,
        public ?string $post_code = null,
        public ?string $division = null,
        public ?string $city = null,
        public ?string $area = null,
        public ?string $zone = null,
        public ?string $country = null,
        public string $preferred_language = 'en',
        // admin-created accounts are trusted; self-registered ones must verify
        public bool $email_verified = true,
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            id: $data['id'] ?? null,
            user_type: $data['user_type'],
            name: $data['name'],
            email: $data['email'],
            phone: $data['phone'] ?? null,
            password: $data['password'] ?? '',
            user_id: $data['user_id'] ?? null,
            company_id: $data['company_id'] ?? null,
            vendor_id: $data['vendor_id'] ?? null,
            status: $data['status'] ?? null,
            designation: $data['designation'] ?? null,
            code: $data['code'] ?? null,
            alternative_email: $data['alternative_email'] ?? null,
            alternative_phone: $data['alternative_phone'] ?? null,
            dob: $data['dob'] ?? null,
            blood_group: $data['blood_group'] ?? null,
            nid: $data['nid'] ?? null,
            passport: $data['passport'] ?? null,
            birth_certificate: $data['birth_certificate'] ?? null,
            tin: $data['tin'] ?? null,
            photo: $data['photo'] ?? null,
            address: $data['address'] ?? null,
            post_code: $data['post_code'] ?? null,
            division: $data['division'] ?? null,
            city: $data['city'] ?? null,
            area: $data['area'] ?? null,
            zone: $data['zone'] ?? null,
            country: $data['country'] ?? null,
            preferred_language: $data['preferred_language'] ?? 'en',
            email_verified: $data['email_verified'] ?? true,
        );
    }

    /**
     * Only columns that exist in user_profiles table.
     * name/email/phone/password stay in users table — do NOT include here.
     *
     * company_id/vendor_id are only set by self-registration, so they are left
     * out when empty to keep an admin edit from clearing them.
     *
     * @return array<string, mixed>
     */
    public function toProfileArray(): array
    {
        $organizationIds = array_filter(
            ['company_id' => $this->company_id, 'vendor_id' => $this->vendor_id],
            fn (?int $id): bool => $id !== null,
        );

        return $organizationIds + [
            'user_id' => $this->user_id,
            'status' => $this->status,
            'designation' => $this->designation,
            'code' => $this->code,
            'alternative_email' => $this->alternative_email,
            'alternative_phone' => $this->alternative_phone,
            'dob' => $this->dob,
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
        ];
    }

    /** @deprecated Use toProfileArray() instead */
    public function toArray(): array
    {
        return $this->toProfileArray();
    }
}
