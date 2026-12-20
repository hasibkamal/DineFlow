<?php

namespace App\Modules\CMS\Policies;

use App\Models\User;
use App\Modules\CMS\Enums\CmsPermission;
use App\Modules\CMS\Models\Configuration;

class ConfigurationPolicy
{
    public function view(User $user, Configuration $configuration): bool
    {
        return $user->can(CmsPermission::ConfigurationView->value);
    }

    public function update(User $user, Configuration $configuration): bool
    {
        return $user->can(CmsPermission::ConfigurationEdit->value);
    }
}
