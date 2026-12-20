<?php

namespace App\Modules\CMS\Observers;

use App\Modules\CMS\Models\Configuration;
use Illuminate\Support\Facades\Cache;

class ConfigurationObserver
{
    public function created(Configuration $configuration): void
    {
        Cache::forget('configuration');
    }

    public function updated(Configuration $configuration): void
    {
        Cache::forget('configuration');
    }
}
