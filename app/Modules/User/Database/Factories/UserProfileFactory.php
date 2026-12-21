<?php

namespace App\Modules\User\Database\Factories;

use App\Models\User;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Models\UserProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UserProfile>
 */
class UserProfileFactory extends Factory
{
    protected $model = UserProfile::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'designation' => fake()->jobTitle(),
            'code' => strtoupper(fake()->bothify('USR-####')),
            'alternative_email' => fake()->unique()->safeEmail(),
            'alternative_phone' => fake()->unique()->phoneNumber(),
            'dob' => fake()->date(),
            'blood_group' => fake()->randomElement(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
            'nid' => fake()->numerify('##########'),
            'passport' => strtoupper(fake()->bothify('??#######')),
            'birth_certificate' => fake()->numerify('################'),
            'tin' => fake()->numerify('###########'),
            'photo' => null,
            'address' => fake()->streetAddress(),
            'post_code' => fake()->postcode(),
            'country' => fake()->country(),
            'division' => fake()->state(),
            'city' => fake()->city(),
            'area' => fake()->citySuffix(),
            'zone' => fake()->word(),
            'preferred_language' => fake()->randomElement(['en', 'bn']),
            'last_login_at' => fake()->dateTimeBetween('-1 month', 'now'),
            'last_login_ip' => '127.0.0.1',
            // defaultFields()
            'status' => UserStatus::Active,
            'is_archive' => false,
            'created_by' => User::factory(),
            'updated_by' => User::factory(),
            'deleted_by' => null,
        ];
    }
}
