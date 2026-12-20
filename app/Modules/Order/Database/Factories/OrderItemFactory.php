<?php

namespace App\Modules\Order\Database\Factories;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderItem>
 */
class OrderItemFactory extends Factory
{
    protected $model = OrderItem::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'round_id' => null,
            'product_id' => Product::factory(),
            'user_id' => null,
            'price' => (string) fake()->numberBetween(300, 2000),
            'quantity' => (string) fake()->numberBetween(1, 4),
            'is_archive' => false,
        ];
    }
}
