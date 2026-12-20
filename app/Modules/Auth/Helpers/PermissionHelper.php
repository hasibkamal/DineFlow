<?php

namespace App\Modules\Auth\Helpers;

use App\Models\User;

/**
 * Permission Helper.
 *
 * Provides convenient helper functions for permission and role checking.
 */
class PermissionHelper
{
    /**
     * Check if user has permission.
     */
    public static function userHasPermission(?User $user, string $permission): bool
    {
        if (! $user) {
            return false;
        }

        return $user->can($permission);
    }

    /**
     * Check if user has any of the given permissions.
     *
     * @param  array<int, string>  $permissions
     */
    public static function userHasAnyPermission(?User $user, array $permissions): bool
    {
        if (! $user) {
            return false;
        }

        return $user->hasAnyPermission($permissions);
    }

    /**
     * Check if user has all given permissions.
     *
     * @param  array<int, string>  $permissions
     */
    public static function userHasAllPermissions(?User $user, array $permissions): bool
    {
        if (! $user) {
            return false;
        }

        return $user->hasAllPermissions($permissions);
    }

    /**
     * Check if user has role.
     */
    public static function userHasRole(?User $user, string $role): bool
    {
        if (! $user) {
            return false;
        }

        return $user->hasRole($role);
    }

    /**
     * Check if user has any of the given roles.
     *
     * @param  array<int, string>  $roles
     */
    public static function userHasAnyRole(?User $user, array $roles): bool
    {
        if (! $user) {
            return false;
        }

        return $user->hasAnyRole($roles);
    }

    /**
     * Get module-level permission for module.view-all.
     *
     * @param  string  $module  Module name (product, order, inventory, etc.)
     */
    public static function getViewAllPermission(string $module): string
    {
        return strtolower($module).'.view-all';
    }

    /**
     * Get module-level permission for module.manage.
     *
     * @param  string  $module  Module name
     */
    public static function getManagePermission(string $module): string
    {
        return strtolower($module).'.manage';
    }
}
