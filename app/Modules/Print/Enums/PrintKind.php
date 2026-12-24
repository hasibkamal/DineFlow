<?php

namespace App\Modules\Print\Enums;

/**
 * What a print job prints.
 */
enum PrintKind: string
{
    case Kitchen = 'kitchen';
    case Bill = 'bill';
    case Receipt = 'receipt';
    case Cancel = 'cancel';

    public function label(): string
    {
        return match ($this) {
            self::Kitchen => 'Kitchen ticket',
            self::Bill => 'Guest bill',
            self::Receipt => 'Receipt',
            self::Cancel => 'Cancel ticket',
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
