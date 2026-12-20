<?php

namespace App\Modules\Auth\Repositories;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Spatie\Permission\Models\Permission;

/**
 * Permission Repository.
 *
 * Handles all database queries related to permissions.
 */
class PermissionRepository
{
    /**
     * Create a new repository instance.
     */
    public function __construct(private Permission $permission) {}

    /**
     * Find permission by name.
     */
    public function findByName(string $name): ?Permission
    {
        return $this->permission->where('name', $name)->first();
    }

    /**
     * Find permission by ID.
     */
    public function findById(int $id): ?Permission
    {
        return $this->permission->find($id);
    }

    /**
     * Create a new permission.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Permission
    {
        return $this->permission->create($data);
    }

    /**
     * Update an existing permission.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Permission $permission, array $data): bool
    {
        return $permission->update($data);
    }

    /**
     * Delete a permission.
     */
    public function delete(Permission $permission): bool
    {
        return $permission->delete();
    }

    /**
     * Get all permissions.
     */
    public function all(): Collection
    {
        return $this->permission->all();
    }

    /**
     * Get paginated permissions.
     */
    public function paginate(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
    ): LengthAwarePaginator {
        return $this->applyFilters($search)
            ->orderBy($sortBy, $sortDirection)
            ->paginate($perPage);
    }

    /**
     * Get permissions by module.
     */
    public function findByModule(string $module): Collection
    {
        $prefix = strtolower($module).'.';

        return $this->permission->where('name', 'like', $prefix.'%')->get();
    }

    /**
     * Check if permission exists.
     */
    public function exists(string $name): bool
    {
        return $this->permission->where('name', $name)->exists();
    }

    /**
     * Count roles a permission is attached to.
     */
    public function countRolesWithPermission(Permission $permission): int
    {
        return $permission->roles()->count();
    }

    /**
     * Bulk create permissions from array.
     *
     * @param  array<int, string>  $names
     */
    public function createMultiple(array $names): void
    {
        foreach ($names as $name) {
            if (! $this->exists($name)) {
                $this->create(['name' => $name]);
            }
        }
    }

    /**
     * Get permissions grouped by module.
     *
     * @return array<string, Collection>
     */
    public function groupedByModule(): array
    {
        $permissions = $this->all();
        $grouped = [];

        foreach ($permissions as $permission) {
            $module = explode('.', $permission->name)[0];
            if (! isset($grouped[$module])) {
                $grouped[$module] = new Collection;
            }
            $grouped[$module]->push($permission);
        }

        return $grouped;
    }

    private function applyFilters(?string $search = null): Builder
    {
        $query = $this->permission->query();

        if ($search) {
            $query->where('name', 'like', "%{$search}%");
        }

        return $query;
    }
}
