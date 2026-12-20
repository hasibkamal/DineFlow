<?php

namespace App\Modules\Auth\Repositories;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Spatie\Permission\Models\Role;

/**
 * Role Repository.
 *
 * Handles all database queries related to roles.
 */
class RoleRepository
{
    /**
     * Create a new repository instance.
     */
    public function __construct(private Role $role) {}

    /**
     * Find role by name.
     */
    public function findByName(string $name): ?Role
    {
        return $this->role->where('name', $name)->first();
    }

    /**
     * Find role by ID.
     */
    public function findById(int $id): ?Role
    {
        return $this->role->find($id);
    }

    /**
     * Create a new role.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Role
    {
        return $this->role->create($data);
    }

    /**
     * Update an existing role.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Role $role, array $data): bool
    {
        return $role->update($data);
    }

    /**
     * Delete a role.
     */
    public function delete(Role $role): bool
    {
        return $role->delete();
    }

    /**
     * Get all roles.
     */
    public function all(): Collection
    {
        return $this->role->all();
    }

    /**
     * Get all roles of a given type.
     */
    public function allOfType(string $type): Collection
    {
        return $this->role->where('type', $type)->get();
    }

    /**
     * Get paginated roles.
     */
    public function paginate(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?string $type = null,
    ): LengthAwarePaginator {
        return $this->applyFilters($search, $type)
            ->with('permissions')
            ->withCount('permissions')
            ->orderBy($sortBy, $sortDirection)
            ->paginate($perPage);
    }

    /**
     * Get roles with permissions.
     */
    public function allWithPermissions(): Collection
    {
        return $this->role->with('permissions')->get();
    }

    /**
     * Check if role exists.
     */
    public function exists(string $name): bool
    {
        return $this->role->where('name', $name)->exists();
    }

    /**
     * Sync permissions for a role.
     *
     * @param  array<int, int>  $permissionIds
     */
    public function syncPermissions(Role $role, array $permissionIds): void
    {
        $role->permissions()->sync($permissionIds);
    }

    /**
     * Count users currently assigned to a role.
     */
    public function countUsersWithRole(Role $role): int
    {
        return User::role($role->name)->count();
    }

    private function applyFilters(?string $search = null, ?string $type = null): Builder
    {
        $query = $this->role->query();

        if ($search) {
            $query->where('name', 'like', "%{$search}%");
        }

        if ($type) {
            $query->where('type', $type);
        }

        return $query;
    }
}
