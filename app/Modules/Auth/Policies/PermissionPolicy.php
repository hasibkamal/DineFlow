<?php

namespace App\Modules\Auth\Policies;

use App\Models\User;
use App\Modules\Auth\Enums\AuthPermission;
use Spatie\Permission\Models\Permission;

/**
 * Permission Policy.
 *
 * Defines authorization rules for permission-related actions.
 * Only Super Admin and Administrator roles can manage permissions.
 */
class PermissionPolicy
{
    /**
     * Determine whether the user can view any permissions.
     */
    public function viewAny(User $user): bool
    {
        return $user->can(AuthPermission::PermissionView->value);
    }

    /**
     * Determine whether the user can view a specific permission.
     */
    public function view(User $user, Permission $permission): bool
    {
        return $user->can(AuthPermission::PermissionView->value);
    }

    /**
     * Determine whether the user can create permissions.
     */
    public function create(User $user): bool
    {
        return $user->can(AuthPermission::PermissionCreate->value);
    }

    /**
     * Determine whether the user can update a permission.
     */
    public function update(User $user, Permission $permission): bool
    {
        return $user->can(AuthPermission::PermissionEdit->value);
    }

    /**
     * Determine whether the user can delete a permission.
     */
    public function delete(User $user, Permission $permission): bool
    {
        return $user->can(AuthPermission::PermissionDelete->value);
    }

    /**
     * Determine whether the user can restore a permission.
     */
    public function restore(User $user, Permission $permission): bool
    {
        return $user->can(AuthPermission::PermissionDelete->value);
    }

    /**
     * Determine whether the user can permanently delete a permission.
     */
    public function forceDelete(User $user, Permission $permission): bool
    {
        return $user->can(AuthPermission::PermissionDelete->value);
    }
}
