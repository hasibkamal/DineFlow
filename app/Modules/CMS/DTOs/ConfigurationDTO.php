<?php

namespace App\Modules\CMS\DTOs;

use App\Modules\CMS\Enums\ConfigurationStatus;

readonly class ConfigurationDTO
{
    public function __construct(
        public ?string $restaurant_name = null,
        public ?string $logo = null,
        public ?string $registration_number = null,
        public ?string $receipt_footer = null,
        public ?string $receipt_credit = null,
        public int $tax_dine_in = 10,
        public int $tax_takeout = 8,
        public int $paper_width = 80,
        public bool $auto_print_kitchen = true,
        public bool $auto_print_receipt = false,
        public bool $kitchen_prices = false,
        public ?string $status = null,
        public bool $is_archive = false,
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            restaurant_name: $data['restaurant_name'] ?? null,
            logo: $data['logo'] ?? null,
            registration_number: $data['registration_number'] ?? null,
            receipt_footer: $data['receipt_footer'] ?? null,
            receipt_credit: $data['receipt_credit'] ?? null,
            tax_dine_in: (int) ($data['tax_dine_in'] ?? 10),
            tax_takeout: (int) ($data['tax_takeout'] ?? 8),
            paper_width: (int) ($data['paper_width'] ?? 80),
            auto_print_kitchen: (bool) ($data['auto_print_kitchen'] ?? true),
            auto_print_receipt: (bool) ($data['auto_print_receipt'] ?? false),
            kitchen_prices: (bool) ($data['kitchen_prices'] ?? false),
            status: $data['status'] ?? ConfigurationStatus::Active->value,
            is_archive: $data['is_archive'] ?? false,
        );
    }

    public function toArray(): array
    {
        return [
            'restaurant_name' => $this->restaurant_name,
            'logo' => $this->logo,
            'registration_number' => $this->registration_number,
            'receipt_footer' => $this->receipt_footer,
            'receipt_credit' => $this->receipt_credit,
            'tax_dine_in' => $this->tax_dine_in,
            'tax_takeout' => $this->tax_takeout,
            'paper_width' => $this->paper_width,
            'auto_print_kitchen' => $this->auto_print_kitchen,
            'auto_print_receipt' => $this->auto_print_receipt,
            'kitchen_prices' => $this->kitchen_prices,
            'status' => $this->status,
            'is_archive' => $this->is_archive,
        ];
    }
}
