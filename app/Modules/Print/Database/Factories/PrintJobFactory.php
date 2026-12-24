<?php

namespace App\Modules\Print\Database\Factories;

use App\Modules\Order\Models\Order;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Enums\PrintStatus;
use App\Modules\Print\Models\PrintJob;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PrintJob>
 */
class PrintJobFactory extends Factory
{
    protected $model = PrintJob::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'round_id' => null,
            'user_id' => null,
            'kind' => PrintKind::Kitchen,
            'copies' => 1,
            'print_status' => PrintStatus::Waiting,
            'attempts' => 0,
            'is_archive' => false,
        ];
    }

    public function printed(): static
    {
        return $this->state(fn (): array => [
            'print_status' => PrintStatus::Printed,
            'printed_at' => now(),
        ]);
    }

    public function failed(): static
    {
        return $this->state(fn (): array => [
            'print_status' => PrintStatus::Failed,
            'attempts' => 3,
            'error' => 'The printer did not respond.',
        ]);
    }
}
