<?php

namespace App\Modules\Auth\Enums;

use App\Modules\CMS\Enums\CmsPermission;
use App\Modules\Dashboard\Enums\DashboardPermission;
use App\Modules\Notification\Enums\NotificationPermission;
use App\Modules\Order\Enums\OrderPermission;
use App\Modules\Product\Enums\ProductPermission;
use App\Modules\Report\Enums\ReportPermission;
use App\Modules\User\Enums\UserPermission;

/**
 * Central collection of every module's permission enum.
 *
 * Each business module owns its own permission enum. This class only
 * gathers their values into a single flat list for seeding and lookups —
 * register a new module's enum here when it defines one.
 */
final class PermissionEnum
{
    /**
     * @return array<int, string>
     */
    public static function all(): array
    {
        return [
            ...AuthPermission::values(),
            ...CmsPermission::values(),
            ...DashboardPermission::values(),
            ...NotificationPermission::values(),
            ...OrderPermission::values(),
            ...ProductPermission::values(),
            ...ReportPermission::values(),
            ...UserPermission::values(),
        ];
    }
}
