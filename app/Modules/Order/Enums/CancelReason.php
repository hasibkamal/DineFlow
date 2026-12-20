<?php

namespace App\Modules\Order\Enums;

/**
 * Why a whole order was cancelled, picked from chips in the admin cancel dialog.
 * The column is a plain string, so it is not cast to this enum.
 */
enum CancelReason: string
{
    case EntryMistake = 'Entry mistake';
    case CustomerChangedMind = 'Customer changed mind';
    case SoldOut = 'Sold out';
    case TookTooLong = 'Took too long';

    public function label(): string
    {
        return $this->value;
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
