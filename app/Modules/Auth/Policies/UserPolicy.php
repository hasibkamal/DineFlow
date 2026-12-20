<?php

namespace App\Modules\Auth\Policies;

use App\Models\User;
use App\Modules\User\Enums\UserPermission;
use Spatie\Permission\Models\Role;

/**
 * User Policy.
 *
 * Defines authorization rules for user-related actions.
 */
class UserPolicy
{
    public function __construct(private RolePolicy $rolePolicy) {}

    /**
     * Determine whether the user can view any users.
     */
    public function viewAny(User $user): bool
    {
        return $user->can(UserPermission::UserViewAll->value)
            || $user->can(UserPermission::UserView->value)
            || $this->rolePolicy->assignmentScopeFor($user) !== null;
    }

    /**
     * Determine whether the user can view a specific user.
     */
    public function view(User $user, User $target): bool
    {
        // Users can view themselves
        if ($user->id === $target->id) {
            return true;
        }

        // Check permission
        if ($user->can(UserPermission::UserViewAll->value)) {
            return true;
        }

        // Or fall back to role-assignment scope (e.g. a Company Admin
        // viewing a user in their own company).
        return $this->assignRoles($user, $target);
    }

    /**
     * Determine whether the user can create users.
     */
    public function create(User $user): bool
    {
        return $user->can(UserPermission::UserCreate->value);
    }

    /**
     * Determine whether the user can update a user.
     */
    public function update(User $user, User $target): bool
    {
        // Users can update themselves
        if ($user->id === $target->id) {
            return true;
        }

        // Check permission
        return $user->can(UserPermission::UserEdit->value);
    }

    /**
     * Determine whether the user can delete a user.
     */
    public function delete(User $user, User $target): bool
    {
        // Users cannot delete themselves
        if ($user->id === $target->id) {
            return false;
        }

        return $user->can(UserPermission::UserDelete->value);
    }

    /**
     * Determine whether the user can restore a user.
     */
    public function restore(User $user, User $target): bool
    {
        return $user->can(UserPermission::UserDelete->value);
    }

    /**
     * Determine whether the user can permanently delete a user.
     */
    public function forceDelete(User $user, User $target): bool
    {
        return $user->can(UserPermission::UserDelete->value);
    }

    /**
     * Determine whether the user can activate a user.
     */
    public function activate(User $user, User $target): bool
    {
        return $user->can(UserPermission::UserActivate->value);
    }

    /**
     * Determine whether the user can deactivate a user.
     */
    public function deactivate(User $user, User $target): bool
    {
        return $user->can(UserPermission::UserDeactivate->value);
    }

    /**
     * Determine whether the user can suspend a user.
     */
    public function suspend(User $user, User $target): bool
    {
        return $user->can(UserPermission::UserSuspend->value);
    }

    /**
     * Determine whether the user can assign roles to users at all — the
     * coarse, target-agnostic check gating the role-sync endpoint.
     * Delegates to the same assignment scope RolePolicy computes for
     * assignRoles()/assignRole(): a null scope means no assignment access
     * whatsoever, regardless of target. This can't be a raw `user.*`
     * permission check — Company/Vendor Admins are granted assignment
     * access purely via their role (see RolePolicy::assignmentScopeFor()),
     * not via any Spatie permission.
     */
    public function assign(User $user): bool
    {
        return $this->rolePolicy->assignmentScopeFor($user) !== null;
    }

    /**
     * Determine whether the user can assign roles to a target user at all.
     *
     * Encodes the target-level rules (user type + company/vendor
     * ownership); which specific role types are assignable is checked
     * separately by assignRole().
     *
     * - Super Admin / Developer: any target.
     * - Admin: core-type targets only.
     * - Company Admin: targets within their own company only.
     * - Vendor Admin: targets within their own vendor only.
     */
    public function assignRoles(User $user, User $target): bool
    {
        return $this->rolePolicy->scopeAllowsTarget(
            $this->rolePolicy->assignmentScopeFor($user),
            $target,
        );
    }

    /**
     * Determine whether the user can assign the given role to the target user.
     */
    public function assignRole(User $user, User $target, Role $role): bool
    {
        return $this->rolePolicy->assign($user, $role, $target);
    }

    public function security(User $user): bool
    {
        return $user->can(UserPermission::UserSecurity->value);
    }

    public function profileEdit(User $user): bool
    {
        return $user->can(UserPermission::UserProfileEdit->value);
    }
}
