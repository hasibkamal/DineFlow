<?php

namespace App\Modules\User\Enums;

enum UserType: string
{
    case Core = 'core';
    case Company = 'company';
    case Customer = 'customer';
    case Vendor = 'vendor';

    public function label(): string
    {
        return match ($this) {
            self::Core => 'Core',
            self::Company => 'Company',
            self::Customer => 'Customer',
            self::Vendor => 'Vendor',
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
