<?php

namespace App\Modules\Product\Database\Factories;

use App\Models\User;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->words(3, true);

        return [
            'category_id' => ProductCategory::query()->inRandomOrder()->value('id'),
            'name' => $name,
            'name_ja' => null,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1000, 9999),
            'price' => fake()->numberBetween(3, 40) * 100,
            'sort_order' => fake()->optional()->numberBetween(0, 100),
            'status' => fake()->randomElement(ProductStatus::cases()),
            'created_by' => User::factory(),
            'updated_by' => User::factory(),
        ];
    }

    /**
     * State for products shown on the staff menu.
     */
    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ProductStatus::Active,
        ]);
    }

    /**
     * State for products hidden from the staff menu.
     */
    public function hidden(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ProductStatus::Hidden,
        ]);
    }
}
