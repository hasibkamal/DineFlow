<?php

namespace App\Modules\Report\Services;

use App\Models\User;
use App\Modules\Report\Enums\CashDenomination;
use App\Modules\Report\Models\DailyClose;
use App\Modules\Report\Repositories\ReportRepository;

/**
 * Closes a business day: takes the day's sales as they stand, works out the cash that should be
 * in the drawer (the opening cash plus the cash taken) and compares it with the counted cash.
 */
class DailyCloseService
{
    public function __construct(
        private ReportRepository $repository,
    ) {}

    /**
     * @param  array<int|string, int|string|null>  $counts  How many of each note and coin, keyed by its value in yen.
     */
    public function close(string $date, int $openingCash, array $counts, ?string $note, User $closer): DailyClose
    {
        $sales = $this->repository->daySales($date);
        $cashCounts = $this->cashCounts($counts);
        $counted = array_sum(array_map(
            fn (int $denomination, int $count): int => $denomination * $count,
            array_keys($cashCounts),
            $cashCounts,
        ));
        $expected = $sales['cash'] + $openingCash;

        return $this->repository->saveClose($date, [
            'orders_count' => $sales['orders'],
            'sales_total' => $sales['total'],
            'cash_total' => $sales['cash'],
            'card_total' => $sales['card'],
            'paypay_total' => $sales['paypay'],
            'uber_total' => $sales['uber'],
            'opening_cash' => $openingCash,
            'expected_cash' => $expected,
            'counted_cash' => $counted,
            'difference' => $counted - $expected,
            'cash_counts' => $cashCounts,
            'note' => $note,
            'closed_by' => $closer->id,
            'closed_at' => now(),
        ]);
    }

    /**
     * Every denomination with its count, zero for any left out.
     *
     * @param  array<int|string, int|string|null>  $counts
     * @return array<int, int>
     */
    private function cashCounts(array $counts): array
    {
        $result = [];

        foreach (CashDenomination::values() as $denomination) {
            $result[$denomination] = max(0, (int) ($counts[$denomination] ?? 0));
        }

        return $result;
    }
}
