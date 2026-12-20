<?php

namespace App\Modules\Order\Enums;

use Illuminate\Support\Carbon;

/**
 * The period picker on the completed orders and transactions lists.
 */
enum ListPeriod: string
{
    case Today = 'today';
    case Yesterday = 'yesterday';
    case Last7Days = '7';
    case Last15Days = '15';
    case ThisMonth = 'month';
    case Last3Months = '90';
    case Last6Months = '180';
    case ThisYear = 'year';
    case Custom = 'custom';

    /**
     * The first and last day the period covers, as Y-m-d. A custom period takes the given
     * dates, ignoring any that are not Y-m-d.
     *
     * @return array{0: ?string, 1: ?string}
     */
    public function range(mixed $from = null, mixed $to = null): array
    {
        $today = Carbon::today();

        return match ($this) {
            self::Today => [$today->toDateString(), $today->toDateString()],
            self::Yesterday => [$today->copy()->subDay()->toDateString(), $today->copy()->subDay()->toDateString()],
            self::Last7Days, self::Last15Days, self::Last3Months, self::Last6Months => [
                $today->copy()->subDays((int) $this->value - 1)->toDateString(),
                $today->toDateString(),
            ],
            self::ThisMonth => [$today->copy()->startOfMonth()->toDateString(), $today->toDateString()],
            self::ThisYear => [$today->copy()->startOfYear()->toDateString(), $today->toDateString()],
            self::Custom => [self::date($from), self::date($to)],
        };
    }

    /**
     * The range of a period id from the query string; no period (or an unknown one) covers all dates.
     *
     * @return array{0: ?string, 1: ?string}
     */
    public static function rangeOf(mixed $period, mixed $from = null, mixed $to = null): array
    {
        return (is_string($period) ? self::tryFrom($period) : null)?->range($from, $to) ?? [null, null];
    }

    private static function date(mixed $value): ?string
    {
        return is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) ? $value : null;
    }
}
