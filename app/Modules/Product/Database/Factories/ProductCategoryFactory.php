<?php

namespace App\Modules\Product\Database\Factories;

use App\Models\User;
use App\Modules\Product\Enums\ProductCategoryStatus;
use App\Modules\Product\Models\ProductCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductCategoryFactory extends Factory
{
    protected $model = ProductCategory::class;

    public function definition(): array
    {
        $name = $this->faker->words(2, true);

        return [
            'name' => $name,
            'name_ja' => null,
            'slug' => Str::slug($name).'-'.$this->faker->unique()->numberBetween(1000, 9999),
            'sort_order' => $this->faker->numberBetween(0, 50),
            'status' => ProductCategoryStatus::Active,
            'created_by' => User::factory(),
            'updated_by' => User::factory(),
        ];
    }
}
