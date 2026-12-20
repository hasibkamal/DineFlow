<?php

namespace App\Modules\Order\Database\Factories;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderRound;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderRound>
 */
class OrderRoundFactory extends Factory
{
    protected $model = OrderRound::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'user_id' => null,
            'table_number' => fn (array $attributes) => Order::find($attributes['order_id'])?->table_number,
            'is_printed' => false,
            'is_archive' => false,
        ];
    }
}
