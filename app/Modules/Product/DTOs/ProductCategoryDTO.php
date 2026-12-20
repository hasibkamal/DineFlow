<?php

namespace App\Modules\Product\DTOs;

/**
 * The fields the admin category form edits: its English and Japanese names.
 */
readonly class ProductCategoryDTO
{
    public function __construct(
        public string $name,
        public ?string $name_ja = null,
    ) {}

    /**
     * @param  array{name: string, name_ja?: string|null}  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            name: trim($data['name']),
            name_ja: filled($data['name_ja'] ?? null) ? trim($data['name_ja']) : null,
        );
    }

    /**
     * @return array{name: string, name_ja: string|null}
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'name_ja' => $this->name_ja,
        ];
    }
}
