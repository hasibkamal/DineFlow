<?php

namespace App\Modules\Dashboard\Enums;

/**
 * Dashboard module permissions.
 */
enum DashboardPermission: string
{
    case CoreView = 'dashboard.core.view';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
