<?php

namespace App\Modules\Auth\Policies;

use App\Models\User;
use App\Modules\Auth\DTOs\RoleAssignmentScopeDTO;
use App\Modules\Auth\Enums\AuthPermission;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\User\Enums\UserType;
use Spatie\Permission\Models\Role;

/**
 * Role Policy.
 *
 * Owns every authorization decision for roles — every method here answers a
 * yes/no question for a given actor (and, where relevant, a role and/or
 * target user). It does not compute lists, options, or paginated data; that
 * "what should this actor see" filtering logic lives in RoleService, which
 * asks this policy for the underlying decisions instead of recomputing them.
 *
 * Three distinct concerns, each with its own rule:
 *
 * - Viewing (viewAny/view): 'role.view', or any assignment scope (Super
 *   Admin, Developer, Manager) — see RoleService::visibleRoleType().
 * - Managing definitions (create/update/delete): Super Admin/Developer only
 *   — even a Manager cannot create, edit, or delete a role.
 * - Assigning an existing role to a user (assign): the role's type must
 *   match the user's type (admin or staff), and a Manager may never hand
 *   out Super Admin or Developer — see assign().
 *
 * A note on `Role $role->type`: every Role instance flowing through this
 * class is the package-configured Spatie\Permission\Models\Role (see
 * config('permission.models.role')), which has no UserType cast on `type`
 * — that cast only exists on this app's own (currently unused) Role
 * subclass. So `$role->type` is always a raw string here, and any
 * comparison against a UserType enum must go through the enum's ->value.
 * roleMatchesUserType() is the one place that comparison is made.
 */
class RolePolicy
{
    /**
     * Determine whether the user can view any roles.
     *
     * Holding 'role.view', or any role-assignment scope (Super Admin,
     * Developer, Manager), grants entry to the Roles screen. RoleController
     * filters the list itself via RoleService::visibleRoleType().
     */
    public function viewAny(User $user): bool
    {
        return $user->can(AuthPermission::RoleView->value) || $this->assignmentScopeFor($user) !== null;
    }

    /**
     * Determine whether the user can view a specific role (also used for
     * the edit-form's GET request — submitting the edit is separately
     * gated by update()).
     */
    public function view(User $user, Role $role): bool
    {
        return $this->scopeAllowsRole($this->assignmentScopeFor($user), $role);
    }

    /**
     * Determine whether the user can create roles.
     *
     * Role *definitions* (create/update/delete) are managed exclusively by
     * Super Admin/Developer — even a Manager, who can view and assign roles,
     * may not create new ones. Assigning an existing role to a user
     * is a separate concern, see assign().
     */
    public function create(User $user): bool
    {
        return $this->isSuperAdminOrDeveloper($user);
    }

    /**
     * Determine whether the user can update a role.
     */
    public function update(User $user, Role $role): bool
    {
        return $this->isSuperAdminOrDeveloper($user);
    }

    /**
     * Determine whether the user can delete a role.
     */
    public function delete(User $user, Role $role): bool
    {
        return $this->isSuperAdminOrDeveloper($user);
    }

    /**
     * Determine whether the user can restore a role.
     */
    public function restore(User $user, Role $role): bool
    {
        return $this->isSuperAdminOrDeveloper($user);
    }

    /**
     * Determine whether the user can permanently delete a role.
     */
    public function forceDelete(User $user, Role $role): bool
    {
        return $this->isSuperAdminOrDeveloper($user);
    }

    /**
     * Determine whether the user can assign the given role to the target user.
     *
     * A role's type must always match the target's own user type — admin
     * users only get admin roles, staff users only staff roles — regardless
     * of the actor's own scope. Beyond that:
     *
     * - Super Admin / Developer: any matching-type role, to any user.
     * - Manager: any matching-type role except Super Admin/Developer.
     * - Anyone else: nothing.
     */
    public function assign(User $user, Role $role, User $target): bool
    {
        if (! $this->roleMatchesUserType($role, $target)) {
            return false;
        }

        $scope = $this->assignmentScopeFor($user);

        return $this->scopeAllowsTarget($scope, $target) && $this->scopeAllowsRoleAssignment($scope, $role);
    }

    /**
     * Whether the given role's type matches the target user's own type —
     * the one rule that applies unconditionally, regardless of actor scope.
     * See the class docblock for why this can't just be `$role->type ===
     * $target->type`.
     */
    public function roleMatchesUserType(Role $role, User $target): bool
    {
        return $role->type === $target->type->value;
    }

    private function isSuperAdminOrDeveloper(User $user): bool
    {
        return $user->hasRole(RolesEnum::SuperAdmin->value) || $user->hasRole(RolesEnum::Developer->value);
    }

    /**
     * Resolve which users and role type the given actor may assign roles
     * to / view, based on their own management role:
     *
     * - Super Admin / Developer: unrestricted.
     * - Manager: admin and staff users, but not Super Admin/Developer roles.
     * - Anyone else: no assignment access (null).
     */
    public function assignmentScopeFor(User $user): ?RoleAssignmentScopeDTO
    {
        if ($user->hasRole(RolesEnum::SuperAdmin->value) || $user->hasRole(RolesEnum::Developer->value)) {
            return new RoleAssignmentScopeDTO(unrestricted: true);
        }

        if ($user->hasRole(RolesEnum::Manager->value)) {
            return new RoleAssignmentScopeDTO(unrestricted: false);
        }

        return null;
    }

    /**
     * Determine whether the given scope permits managing roles for the target user.
     */
    public function scopeAllowsTarget(?RoleAssignmentScopeDTO $scope, User $target): bool
    {
        if ($scope === null) {
            return false;
        }

        if ($scope->unrestricted) {
            return true;
        }

        return $scope->userType === null || $target->type === $scope->userType;
    }

    /**
     * Determine whether the given scope permits assigning this role.
     */
    public function scopeAllowsRole(?RoleAssignmentScopeDTO $scope, Role $role): bool
    {
        if ($scope === null) {
            return false;
        }

        return $scope->unrestricted || $scope->userType === null || $role->type === $scope->userType->value;
    }

    /**
     * Determine whether the given scope permits assigning this role *to a user*.
     *
     * Matches scopeAllowsRole()'s type check, but additionally withholds
     * Super Admin and Developer from every restricted actor — a Manager may
     * hand out any other role, but never these two highest-
     * privilege roles. Only an unrestricted actor (Super Admin/Developer)
     * may assign Super Admin or Developer.
     */
    public function scopeAllowsRoleAssignment(?RoleAssignmentScopeDTO $scope, Role $role): bool
    {
        if (! $this->scopeAllowsRole($scope, $role)) {
            return false;
        }

        if ($scope->unrestricted) {
            return true;
        }

        return ! in_array($role->name, self::restrictedAssignmentRoleNames(), true);
    }

    /**
     * Role names no restricted (non-unrestricted) actor may ever assign to a
     * user, regardless of matching type — reserved for Super Admin/Developer
     * themselves.
     *
     * @return list<string>
     */
    private static function restrictedAssignmentRoleNames(): array
    {
        return RolesEnum::protectedValues();
    }
}
