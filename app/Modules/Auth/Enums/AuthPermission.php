<?php

namespace App\Modules\Auth\Enums;

/**
 * Role & permission management permissions (Super Admin only).
 */
enum AuthPermission: string
{
    case RoleView = 'role.view';
    case RoleCreate = 'role.create';
    case RoleEdit = 'role.edit';
    case RoleDelete = 'role.delete';
    case PermissionView = 'permission.view';
    case PermissionCreate = 'permission.create';
    case PermissionEdit = 'permission.edit';
    case PermissionDelete = 'permission.delete';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
