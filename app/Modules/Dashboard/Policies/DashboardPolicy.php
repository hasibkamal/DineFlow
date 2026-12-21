<?php

namespace App\Modules\Dashboard\Policies;

use App\Models\User;
use App\Modules\Dashboard\Enums\DashboardPermission;
use App\Modules\User\Enums\UserType;

class DashboardPolicy
{
    /**
     * Determine whether the user can view the core dashboard.
     */
    public function viewCore(User $user): bool
    {
        return $user->can(DashboardPermission::CoreView->value) && $user->type() === UserType::Admin;
    }
}
