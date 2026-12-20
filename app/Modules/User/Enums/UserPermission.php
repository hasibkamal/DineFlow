<?php

namespace App\Modules\User\Enums;

/**
 * User management module permissions.
 */
enum UserPermission: string
{
    case UserView = 'user.view';
    case UserCreate = 'user.create';
    case UserEdit = 'user.edit';
    case UserDelete = 'user.delete';
    case UserActivate = 'user.activate';
    case UserDeactivate = 'user.deactivate';
    case UserSuspend = 'user.suspend';
    case UserViewAll = 'user.view-all';
    case UserSecurity = 'user.security';
    case UserProfileEdit = 'user.profile.edit';
    case WebUserProfileView = 'web.user.profile.view';
    case WebUserProfileEdit = 'web.user.profile.edit';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
