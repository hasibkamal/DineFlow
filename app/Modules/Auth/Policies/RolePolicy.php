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
 * - Viewing (viewAny/view): 'role.view' covers Super Admin/Admin/Developer;
 *   Company/Vendor Admins qualify via their assignment scope instead, which
 *   also restricts the list to their own role type (company/vendor/core) —
 *   see RoleService::visibleRoleType().
 * - Managing definitions (create/update/delete): Super Admin/Developer only
 *   — even Admin cannot create, edit, or delete a role, regardless of type.
 * - Assigning an existing role to a user (assign): scoped by both role type
 *   and target ownership — see assign()'s docblock for the exact rules per
 *   actor (Admin/Company Admin/Vendor Admin/Super Admin/Developer).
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
     * Holding 'role.view' covers Super Admin/Admin/Developer; Company/Vendor
     * Admins instead qualify via their role-assignment scope. Passing this
     * check only grants entry to the Roles screen — RoleController must
     * additionally filter the actual list via RoleService::visibleRoleType(),
     * so a Company Admin only ever sees company-type roles, a Vendor Admin
     * only vendor-type, and Admin only core-type.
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
     * Super Admin/Developer — even Admin, who can view and assign core-type
     * roles, may not create new ones. Assigning an existing role to a user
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
     * A role's type must always match the target's own user type — Customer
     * users only ever get customer-type roles, Company users only
     * company-type, Vendor users only vendor-type, Core users only
     * core-type — regardless of the actor's own scope. Beyond that:
     *
     * - Super Admin / Developer: any matching-type role, to any user.
     * - Admin: core-type roles (except Super Admin/Developer), to core users.
     * - Company Admin: company-type roles, to users in their own company.
     * - Vendor Admin: vendor-type roles, to users in their own vendor.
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
     * - Admin: core-type users only.
     * - Anyone else: no assignment access (null).
     */
    public function assignmentScopeFor(User $user): ?RoleAssignmentScopeDTO
    {
        if ($user->hasRole(RolesEnum::SuperAdmin->value) || $user->hasRole(RolesEnum::Developer->value)) {
            return new RoleAssignmentScopeDTO(unrestricted: true);
        }

        if ($user->hasRole(RolesEnum::Admin->value)) {
            return new RoleAssignmentScopeDTO(unrestricted: false, userType: UserType::Core);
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

        if ($target->type !== $scope->userType) {
            return false;
        }

        return match ($scope->userType) {
            UserType::Company => $scope->companyId !== null && $target->profile?->company_id === $scope->companyId,
            UserType::Vendor => $scope->vendorId !== null && $target->profile?->vendor_id === $scope->vendorId,
            default => true,
        };
    }

    /**
     * Determine whether the given scope permits assigning this role.
     */
    public function scopeAllowsRole(?RoleAssignmentScopeDTO $scope, Role $role): bool
    {
        if ($scope === null) {
            return false;
        }

        return $scope->unrestricted || $role->type === $scope->userType->value;
    }

    /**
     * Determine whether the given scope permits assigning this role *to a user*.
     *
     * Matches scopeAllowsRole()'s type check, but additionally withholds
     * Super Admin and Developer from every restricted actor — an Admin may
     * hand out any other core-type role, but never these two highest-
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
        return [RolesEnum::SuperAdmin->value, RolesEnum::Developer->value];
    }
}
