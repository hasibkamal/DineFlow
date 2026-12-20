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
            'name' => fake()->company(),
            'description' => fake()->boolean(70) ? fake()->paragraph(3) : null,
            'logo' => fake()->boolean(60) ? 'configurations/logo.png' : null,
            'website' => fake()->boolean(80) ? fake()->url() : null,
            'address' => fake()->boolean(80) ? fake()->address() : null,
            'email' => fake()->boolean(80) ? fake()->companyEmail() : null,
            'phone' => fake()->boolean(80) ? fake()->phoneNumber() : null,
            'copyright' => fake()->boolean(70) ? '© '.date('Y').' '.fake()->company().'. All rights reserved.' : null,
            'facebook' => fake()->boolean(60) ? 'https://facebook.com/'.fake()->slug(2) : null,
            'youtube' => fake()->boolean(40) ? 'https://youtube.com/@'.fake()->slug(2) : null,
            'twitter' => fake()->boolean(50) ? 'https://twitter.com/'.fake()->slug(2) : null,
            'instagram' => fake()->boolean(50) ? 'https://instagram.com/'.fake()->slug(2) : null,
            'linkedin' => fake()->boolean(50) ? 'https://linkedin.com/company/'.fake()->slug(2) : null,
            'pinterest' => fake()->boolean(30) ? 'https://pinterest.com/'.fake()->slug(2) : null,
            'google_plus' => null,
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
