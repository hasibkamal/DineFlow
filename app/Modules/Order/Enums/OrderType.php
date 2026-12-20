<?php

namespace App\Modules\Order\Enums;

/**
 * Where an order comes from. Restaurant and take-out orders are taken on the staff screen;
 * Uber orders are a day's Uber sales total, entered on the transactions page without items.
 * The column is a plain string, so it is not cast to this enum.
 */
enum OrderType: string
{
    case Restaurant = 'restaurant';
    case Takeout = 'takeout';
    case Uber = 'uber';

    public function label(): string
    {
        return match ($this) {
            self::Restaurant => 'Restaurant',
            self::Takeout => 'Takeout',
            self::Uber => 'Uber',
        };
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
