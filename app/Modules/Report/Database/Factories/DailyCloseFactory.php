<?php

namespace App\Modules\Report\Database\Factories;

use App\Modules\Report\Models\DailyClose;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DailyClose>
 */
class DailyCloseFactory extends Factory
{
    protected $model = DailyClose::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $cash = fake()->numberBetween(0, 200) * 100;
        $opening = 30000;
        $counted = $cash + $opening;

        return [
            'business_date' => fake()->unique()->dateTimeBetween('-1 year')->format('Y-m-d'),
            'orders_count' => fake()->numberBetween(0, 60),
            'sales_total' => $cash,
            'cash_total' => $cash,
            'card_total' => 0,
            'paypay_total' => 0,
            'uber_total' => 0,
            'opening_cash' => $opening,
            'expected_cash' => $counted,
            'counted_cash' => $counted,
            'difference' => 0,
            'cash_counts' => [],
            'note' => null,
            'closed_at' => now(),
            'is_archive' => false,
        ];
    }
}
