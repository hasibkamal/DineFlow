<?php

namespace App\Modules\Product\Enums;

/**
 * Whether a product is on the staff menu (active) or hidden from it.
 */
enum ProductStatus: string
{
    case Active = 'active';
    case Hidden = 'hidden';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::Hidden => 'Hidden',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $case) => ['value' => $case->value, 'label' => $case->label()],
            self::cases(),
        );
    }
}
