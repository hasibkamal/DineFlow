<?php

namespace App\Modules\Order\Enums;

/**
 * Payment methods offered by the admin form. The column is a plain string, so it is not cast to this enum.
 */
enum PaymentMethod: string
{
    case Cash = 'cash';
    case Card = 'card';
    case PayPay = 'paypay';
    case Mixed = 'mixed';

    public function label(): string
    {
        return match ($this) {
            self::Cash => 'Cash',
            self::Card => 'Card',
            self::PayPay => 'PayPay',
            self::Mixed => 'Mixed',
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

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
