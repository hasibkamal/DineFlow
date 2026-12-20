<?php

namespace App\Modules\Order\Database\Factories;

use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\PaymentStatus;
use App\Modules\Order\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'tracking_number' => 'ORD-'.fake()->unique()->numerify('######'),
            'user_id' => null,
            'order_type' => 'restaurant',
            'table_number' => (string) fake()->numberBetween(1, 30),
            'total_amount' => fake()->randomFloat(2, 500, 10000),
            'paid_amount' => null,
            'payment_method' => null,
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::Pending,
            'order_date' => fake()->dateTimeBetween('-1 week'),
            'print_request' => false,
            'is_archive' => false,
        ];
    }

    public function paid(): static
    {
        return $this->state(fn (array $attributes) => [
            'payment_status' => PaymentStatus::Paid,
            'payment_method' => 'cash',
            'paid_amount' => $attributes['total_amount'],
            'cash_amount' => $attributes['total_amount'],
        ]);
    }

    public function status(OrderStatus $status): static
    {
        return $this->state(fn (array $attributes) => ['order_status' => $status]);
    }
}
