<?php

namespace App\Modules\User\Database\Seeders;

use App\Models\User;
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

        // Every user, admin or staff, gets one profile.
        $users->filter(fn (User $user) => $user->profile === null)->each(function (User $user) {
            UserProfile::factory()->create(['user_id' => $user->id]);
        });
    }
}
