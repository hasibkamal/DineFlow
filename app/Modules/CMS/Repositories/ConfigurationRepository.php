<?php

namespace App\Modules\CMS\Repositories;

use App\Modules\CMS\Enums\ConfigurationStatus;
use App\Modules\CMS\Models\Configuration;

class ConfigurationRepository
{
    public function getActive(): ?Configuration
    {
        return Configuration::active()->latest()->first();
    }

    public function getOrCreate(): Configuration
    {
        return Configuration::active()->latest()->firstOrCreate(
            [],
            [
                'status' => ConfigurationStatus::Active,
            ]
        );
    }

    public function update(Configuration $configuration, array $data): bool
    {
        return $configuration->update($data);
    }
}
