<?php

namespace App\Modules\Order\Enums;

/**
 * Order module permissions.
 */
enum OrderPermission: string
{
    case OrderView = 'order.view';
    case OrderEdit = 'order.edit';
    case OrderDelete = 'order.delete';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
