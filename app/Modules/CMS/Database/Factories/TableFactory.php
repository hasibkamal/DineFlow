<?php

namespace App\Modules\CMS\Database\Factories;

use App\Models\User;
use App\Modules\CMS\Enums\TableStatus;
use App\Modules\CMS\Models\Table;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Table>
 */
class TableFactory extends Factory
{
    protected $model = Table::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'number' => (string) fake()->unique()->numberBetween(1, 100000),
            'status' => TableStatus::Active,
            'is_archive' => false,
            'created_by' => User::factory(),
            'updated_by' => User::factory(),
        ];
    }

    public function active(): static
    {
        return $this->state(fn (array $attributes) => ['status' => TableStatus::Active]);
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => ['status' => TableStatus::Inactive]);
    }
}
