<?php

namespace App\Modules\Auth\Traits;

/**
 * Has Permissions Trait.
 *
 * Provides helper methods for checking permissions beyond Spatie's defaults.
 */
trait HasPermissions
{
    /**
     * Check if user has any of the given permissions.
     *
     * @param  array<int, string>  $permissions
     */
    public function canAny(array $permissions): bool
    {
        foreach ($permissions as $permission) {
            if ($this->hasPermissionTo($permission)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if user has all of the given permissions.
     *
     * @param  array<int, string>  $permissions
     */
    public function canAll(array $permissions): bool
    {
        foreach ($permissions as $permission) {
            if (! $this->hasPermissionTo($permission)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Get the names of all permissions the user has via its assigned roles.
     *
     * Permissions only ever flow to a user through its roles (role_has_permissions) —
     * this app has no concept of assigning a permission directly to a user.
     *
     * @return array<int, string>
     */
    public function getAllPermissionNames(): array
    {
        return $this->getPermissionsViaRoles()->pluck('name')->toArray();
    }
}
