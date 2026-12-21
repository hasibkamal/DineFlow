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
            'restaurant_name' => config('app.name'),
            'receipt_footer' => 'Thank You',
            'receipt_credit' => '© '.date('Y').' '.config('app.name'),
            'tax_dine_in' => 10,
            'tax_takeout' => 8,
            'paper_width' => 80,
            'status' => ConfigurationStatus::Active,
            'is_archive' => false,
            'created_by' => $user->id,
            'updated_by' => $user->id,
        ]);
    }
}
