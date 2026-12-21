<?php

namespace App\Modules\Report\Enums;

/**
 * Report module permissions.
 */
enum ReportPermission: string
{
    case ReportView = 'report.view';
    case ReportDailyClose = 'report.daily-close';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
