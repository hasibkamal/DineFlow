<?php

namespace App\Modules\CMS\DTOs;

use App\Modules\CMS\Enums\TableStatus;

readonly class TableDTO
{
    public function __construct(
        public string $number,
        public string $status = 'active',
        public bool $is_archive = false,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            number: (string) $data['number'],
            status: $data['status'] ?? TableStatus::Active->value,
            is_archive: (bool) ($data['is_archive'] ?? false),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'number' => $this->number,
            'status' => $this->status,
            'is_archive' => $this->is_archive,
        ];
    }
}
