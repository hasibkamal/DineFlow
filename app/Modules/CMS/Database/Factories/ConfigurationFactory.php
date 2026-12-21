<?php

namespace App\Modules\CMS\Database\Factories;

use App\Models\User;
use App\Modules\CMS\Enums\ConfigurationStatus;
use App\Modules\CMS\Models\Configuration;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Configuration>
 */
class ConfigurationFactory extends Factory
{
    protected $model = Configuration::class;

    public function definition(): array
    {
        return [
            'restaurant_name' => fake()->company(),
            'logo' => fake()->boolean(60) ? 'configurations/logo.png' : null,
            'status' => ConfigurationStatus::Active,
            'is_archive' => false,
            'created_by' => User::factory(),
            'updated_by' => User::factory(),
        ];
    }

    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ConfigurationStatus::Active,
        ]);
    }
}
