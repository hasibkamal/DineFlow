<?php

namespace App\Modules\Report\Enums;

/**
 * The yen notes and coins counted in the cash drawer at the daily close.
 */
enum CashDenomination: int
{
    case Yen10000 = 10000;
    case Yen5000 = 5000;
    case Yen1000 = 1000;
    case Yen500 = 500;
    case Yen100 = 100;
    case Yen50 = 50;
    case Yen10 = 10;
    case Yen5 = 5;
    case Yen1 = 1;

    /**
     * @return array<int, int>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
