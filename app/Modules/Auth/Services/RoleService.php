<?php

namespace App\Modules\Auth\Services;

use App\Models\User;
use App\Modules\Auth\Actions\AssignRoleAction;
use App\Modules\Auth\DTOs\RoleDTO;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\Auth\Policies\RolePolicy;
use App\Modules\Auth\Repositories\RoleRepository;
use App\Modules\Auth\Repositories\UserRepository;
use App\Modules\User\Enums\UserType;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;

/**
 * Role Service.
 *
 * Owns role-related business logic: CRUD operations, validation, data
 * processing, and — the concern this class centralizes — every "what should
 * this actor see" filtering/scoping computation (assignable roles, visible
 * role types, scoped user/role listings). Authorization decisions
 * themselves (can this actor do X) live in RolePolicy; this service asks it
 * for those yes/no answers and uses them to build the actual filtered
 * lists, rather than computing authorization itself. Controllers stay thin
 * by calling straight into this service for both the CRUD actions and the
 * scoped data their pages need.
 */
class RoleService
{
    /**
     * Sentinel role type used by visibleRoleType() to force zero results —
     * no real Role row ever has this type.
     */
    private const string NO_ACCESSIBLE_TYPE = '__no_accessible_role_type__';

    /**
     * Create a new service instance.
     */
    public function __construct(
        private RoleRepository $roleRepository,
        private UserRepository $userRepository,
        private AssignRoleAction $assignRoleAction,
        private RolePolicy $rolePolicy,
    ) {}

    /**
     * Get all roles.
     */
    public function getAllRoles()
    {
        return $this->roleRepository->all();
    }

    /**
     * Get role by ID.
     */
    public function getRoleById(int $id)
    {
        return $this->roleRepository->findById($id);
    }

    /**
     * Get role by name.
     */
    public function getRoleByName(string $name)
    {
        return $this->roleRepository->findByName($name);
    }

    /**
     * Create a new role from a DTO, syncing permissions if provided.
     */
    public function createRole(RoleDTO $dto): Role
    {
        $role = $this->roleRepository->create($dto->toArray());

        if ($dto->permissions !== null) {
            $this->roleRepository->syncPermissions($role, $dto->permissions);
        }

        return $role->load('permissions');
    }

    /**
     * Update a role from a DTO, syncing permissions only when the request explicitly provided them.
     */
    public function updateRole(Role $role, RoleDTO $dto): Role
    {
        $this->roleRepository->update($role, $dto->toArray());

        if ($dto->permissions !== null) {
            $this->roleRepository->syncPermissions($role, $dto->permissions);
        }

        return $role->refresh()->load('permissions');
    }

    /**
     * Delete a role, guarding against deleting the Super Admin role
     * or a role that is still assigned to users.
     */
    public function deleteRole(Role $role): bool
    {
        if ($role->name === RolesEnum::SuperAdmin->value) {
            throw ValidationException::withMessages([
                'role' => 'The Super Admin role cannot be deleted.',
            ]);
        }

        if ($this->roleRepository->countUsersWithRole($role) > 0) {
            throw ValidationException::withMessages([
                'role' => 'This role is still assigned to users and cannot be deleted.',
            ]);
        }

        return $this->roleRepository->delete($role);
    }

    /**
     * Assign role to user.
     *
     * @param  string|array<int, string>  $roles
     */
    public function assignRoleToUser(User $user, string|array $roles): void
    {
        $this->assignRoleAction->execute($user, $roles);
    }

    /**
     * Replace a target user's roles with the given set of role names, on
     * behalf of an acting user.
     *
     * The target itself must already be within the actor's assignment scope
     * (enforced by UserPolicy::assignRoles(), checked via the controller's
     * FormRequest). Beyond that, this re-validates two things every
     * submitted role must satisfy, guarding this method against being
     * called directly with an out-of-scope or mistyped role:
     *
     * - Its type must match the target user's own type (Customer users only
     *   ever get customer-type roles, Company users only company-type, and
     *   so on) — this holds for every actor, including an unrestricted
     *   Super Admin/Developer, since a role's type is a property of the
     *   target, not a privilege of the actor.
     * - For a restricted (non-unrestricted) actor, the role must also be
     *   one their own assignment scope allows them to hand out.
     *
     * All of that "is this allowed" logic is delegated to RolePolicy — this
     * method just validates the request against its answer and performs
     * the sync.
     *
     * @param  array<int, string>  $roleNames
     */
    public function syncUserRoles(User $actor, User $target, array $roleNames): void
    {
        $scope = $this->rolePolicy->assignmentScopeFor($actor);

        if (! $this->rolePolicy->scopeAllowsTarget($scope, $target)) {
            throw ValidationException::withMessages([
                'roles' => 'You are not authorized to manage roles for this user.',
            ]);
        }

        $roles = Role::whereIn('name', $roleNames)->get();

        $mismatched = $roles->reject(fn (Role $role) => $this->rolePolicy->roleMatchesUserType($role, $target));

        if ($mismatched->isNotEmpty()) {
            throw ValidationException::withMessages([
                'roles' => "These roles do not match this user's type: {$mismatched->pluck('name')->implode(', ')}.",
            ]);
        }

        if (! $scope->unrestricted) {
            $disallowed = $roles
                ->reject(fn (Role $role) => $this->rolePolicy->scopeAllowsRoleAssignment($scope, $role))
                ->pluck('name');

            if ($disallowed->isNotEmpty()) {
                throw ValidationException::withMessages([
                    'roles' => "You are not authorized to assign: {$disallowed->implode(', ')}.",
                ]);
            }
        }

        $target->syncRoles($roleNames);
    }

    /**
     * Sync role permissions.
     *
     * @param  array<int, int>  $permissionIds
     */
    public function syncRolePermissions(Role $role, array $permissionIds): void
    {
        $this->roleRepository->syncPermissions($role, $permissionIds);
    }

    /**
     * Get paginated roles.
     */
    public function getPaginatedRoles(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?string $type = null,
    ) {
        return $this->roleRepository->paginate($perPage, $sortBy, $sortDirection, $search, $type);
    }

    /**
     * Get roles with permissions.
     */
    public function getRolesWithPermissions()
    {
        return $this->roleRepository->allWithPermissions();
    }

    /**
     * Get paginated users with their roles eager-loaded, scoped to the
     * given actor's role-assignment scope (e.g. a Company Admin only ever
     * sees users in their own company) — backs the user-roles listing.
     */
    public function getPaginatedUsersWithRoles(
        User $actor,
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
    ): LengthAwarePaginator {
        $scope = $this->rolePolicy->assignmentScopeFor($actor);

        return $this->userRepository->paginateWithRoles(
            perPage: $perPage,
            sortBy: $sortBy,
            sortDirection: $sortDirection,
            search: $search,
            userType: $scope?->userType,
            companyId: $scope?->companyId,
            vendorId: $scope?->vendorId,
        );
    }

    /**
     * Roles the given actor is allowed to assign, per their assignment scope.
     */
    public function assignableRoles(User $actor): Collection
    {
        $scope = $this->rolePolicy->assignmentScopeFor($actor);

        if ($scope === null) {
            return new Collection;
        }

        if ($scope->unrestricted) {
            return $this->roleRepository->all();
        }

        return $this->roleRepository->allOfType($scope->userType->value)
            ->filter(fn (Role $role) => $this->rolePolicy->scopeAllowsRoleAssignment($scope, $role))
            ->values();
    }

    /**
     * Roles the given actor may assign to this specific target user: their
     * own assignable roles (per assignableRoles()), further narrowed to the
     * target's own user type. A role can only ever be assigned to a user of
     * the matching type — Customer users get customer-type roles, Company
     * users get company-type roles, and so on — regardless of who is
     * assigning it or how broad their own scope is. This is what backs the
     * role dropdown on the user role-assignment form.
     */
    public function assignableRolesFor(User $actor, User $target): Collection
    {
        return $this->assignableRoles($actor)
            ->filter(fn (Role $role) => $this->rolePolicy->roleMatchesUserType($role, $target))
            ->values();
    }

    /**
     * The single role type the given actor is confined to when browsing the
     * Roles list, or null if they may see every type:
     *
     * - Company Admin: 'company' — only their own company's roles.
     * - Vendor Admin: 'vendor' — only their own vendor's roles.
     * - Admin: 'core' — only core-type roles.
     * - Super Admin / Developer: null — no restriction, every type.
     * - Anyone who passed RolePolicy::viewAny() on a bare 'role.view'
     *   permission but resolved no assignment scope at all (e.g. a Company
     *   Admin whose profile has no company_id yet): NO_ACCESSIBLE_TYPE — a
     *   sentinel that matches no real role, so they see nothing rather than
     *   every role. A null scope is NOT the same as being unrestricted.
     *
     * RoleController uses this to force the list/type-filter query,
     * overriding any '?type=' the actor might pass — a restricted actor
     * can never widen their view via the query string.
     */
    public function visibleRoleType(User $actor): ?string
    {
        $scope = $this->rolePolicy->assignmentScopeFor($actor);

        if ($scope === null) {
            return self::NO_ACCESSIBLE_TYPE;
        }

        return $scope->unrestricted ? null : $scope->userType->value;
    }

    /**
     * The role type values the given actor is allowed to view or manage in
     * the role management screens, per their assignment scope: every type
     * for Super Admin/Developer, a single type for Admin/Company
     * Admin/Vendor Admin, none otherwise — including anyone who passed
     * RolePolicy::viewAny() on a bare 'role.view' permission but resolved no
     * assignment scope at all (e.g. a Company Admin whose profile has no
     * company_id yet). A null scope is never treated as "every type".
     *
     * @return list<string>
     */
    public function allowedTypeValues(User $actor): array
    {
        $scope = $this->rolePolicy->assignmentScopeFor($actor);

        if ($scope === null) {
            return [];
        }

        if ($scope->unrestricted) {
            return array_map(fn (UserType $type) => $type->value, UserType::cases());
        }

        return [$scope->userType->value];
    }

    /**
     * Role type options (value/label pairs), restricted to those the given
     * actor is allowed to view or manage, for feeding the "Type" select on
     * the role list/create/edit screens.
     *
     * @return list<array{value: string, label: string}>
     */
    public function visibleTypeOptions(User $actor): array
    {
        $allowed = $this->allowedTypeValues($actor);

        return array_values(array_filter(
            UserType::options(),
            fn (array $option) => in_array($option['value'], $allowed, true),
        ));
    }
}
