<?php

namespace App\Modules\CMS\Database\Seeders;

use App\Models\User;
use App\Modules\CMS\Enums\ConfigurationStatus;
use App\Modules\CMS\Models\Configuration;
use Illuminate\Database\Seeder;

class ConfigurationSeeder extends Seeder
{
    public function run(): void
    {
        if (Configuration::exists()) {
            return;
        }

        $user = User::first() ?? User::factory()->create();

        Configuration::create([
            'name' => 'Website',
            'description' => 'The leading B2B industrial marketplace connecting buyers and suppliers.',
            'website' => 'https://website.com',
            'email' => 'info@website.com',
            'phone' => '+1 800 000 0000',
            'copyright' => '© '.date('Y').' Website. All rights reserved.',
            'status' => ConfigurationStatus::Active,
            'is_archive' => false,
            'created_by' => $user->id,
            'updated_by' => $user->id,
        ]);
    }
}
