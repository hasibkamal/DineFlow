<?php

namespace App\Modules\User\Database\Seeders;

use App\Models\User;
use App\Modules\User\Enums\UserType;
use App\Modules\User\Models\UserProfile;
use Illuminate\Database\Seeder;

class UserProfileSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = User::all();

        if ($users->isEmpty()) {
            $users = User::factory(10)->create();
        }

        // Create customer profiles
        $users->where('type', UserType::Customer)->each(function (User $user) {
            UserProfile::factory()->customer()->create(['user_id' => $user->id]);
        });

        // Create company profiles
        $users->where('type', UserType::Company)->each(function (User $user) {
            UserProfile::factory()->company()->create(['user_id' => $user->id]);
        });

        // Create vendor profiles
        $users->where('type', UserType::Vendor)->each(function (User $user) {
            UserProfile::factory()->vendor()->create(['user_id' => $user->id]);
        });

        // Create core profiles
        $users->where('type', UserType::Core)->each(function (User $user) {
            UserProfile::factory()->core()->create(['user_id' => $user->id]);
        });
    }
}
