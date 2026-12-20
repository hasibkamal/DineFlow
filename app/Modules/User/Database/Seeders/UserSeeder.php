<?php

namespace App\Modules\User\Database\Seeders;

use App\Models\User;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Enums\UserType;
use App\Modules\User\Models\UserProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (config('defaults.users', []) as $userData) {
            $user = User::firstOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'type' => UserType::from($userData['type']),
                    'password' => Hash::make($userData['password']),
                    'email_verified_at' => now(),
                ],
            );

            $user->assignRole($userData['role']);

            UserProfile::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'status' => UserStatus::Active,
                    'is_archive' => false,
                    'created_by' => $user->id,
                    'updated_by' => $user->id,
                ],
            );
        }
    }
}
