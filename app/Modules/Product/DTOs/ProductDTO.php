<?php

namespace App\Modules\Product\DTOs;

use App\Modules\Product\Enums\ProductStatus;

/**
 * A product as the admin form submits it: names, category, whole-yen price,
 * menu position and whether it shows on the staff menu.
 */
readonly class ProductDTO
{
    public function __construct(
        public ?int $id,
        public int $category_id,
        public string $name,
        public ?string $name_ja,
        public int $price,
        public ?int $sort_order = null,
        public string $status = ProductStatus::Active->value,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            id: $data['id'] ?? null,
            category_id: (int) $data['category_id'],
            name: trim($data['name']),
            name_ja: filled($data['name_ja'] ?? null) ? trim($data['name_ja']) : null,
            price: (int) $data['price'],
            sort_order: isset($data['sort_order']) ? (int) $data['sort_order'] : null,
            status: $data['status'] ?? ProductStatus::Active->value,
        );
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'name' => $this->name,
            'name_ja' => $this->name_ja,
            'price' => $this->price,
            'sort_order' => $this->sort_order,
            'status' => $this->status,
        ];
    }
}
