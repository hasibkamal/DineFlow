<?php

namespace App\Modules\Report\Policies;

use App\Models\User;
use App\Modules\Report\Enums\ReportPermission;
use App\Modules\User\Enums\UserType;

/**
 * The reports have no model of their own to key a policy off, so these are Gate abilities
 * (see ReportServiceProvider). Only admin users see reports.
 */
class ReportPolicy
{
    /**
     * Item wise sales, item summary and daily sales.
     */
    public function viewSales(User $user): bool
    {
        return $user->type() === UserType::Admin && $user->can(ReportPermission::ReportView->value);
    }

    /**
     * Open the daily close and save it.
     */
    public function closeDay(User $user): bool
    {
        return $user->type() === UserType::Admin && $user->can(ReportPermission::ReportDailyClose->value);
    }
}
