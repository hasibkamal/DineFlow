<?php

namespace App\Modules\Auth\Services;

use App\Modules\Auth\DTOs\PermissionDTO;
use App\Modules\Auth\Repositories\PermissionRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Permission;

/**
 * Permission Service.
 *
 * Manages permission-related business logic and transactions.
 */
class PermissionService
{
    /**
     * Create a new service instance.
     */
    public function __construct(private PermissionRepository $permissionRepository) {}

    /**
     * Get all permissions.
     */
    public function getAllPermissions()
    {
        return $this->permissionRepository->all();
    }

    /**
     * Get permission by ID.
     */
    public function getPermissionById(int $id)
    {
        return $this->permissionRepository->findById($id);
    }

    /**
     * Get permission by name.
     */
    public function getPermissionByName(string $name)
    {
        return $this->permissionRepository->findByName($name);
    }

    /**
     * Create a new permission from a DTO.
     */
    public function createPermission(PermissionDTO $dto): Permission
    {
        return $this->permissionRepository->create($dto->toArray());
    }

    /**
     * Update a permission from a DTO.
     */
    public function updatePermission(Permission $permission, PermissionDTO $dto): Permission
    {
        $this->permissionRepository->update($permission, $dto->toArray());

        return $permission->refresh();
    }

    /**
     * Delete a permission, guarding against deleting one still attached to roles.
     */
    public function deletePermission(Permission $permission): bool
    {
        if ($this->permissionRepository->countRolesWithPermission($permission) > 0) {
            throw ValidationException::withMessages([
                'permission' => 'This permission is still assigned to roles and cannot be deleted.',
            ]);
        }

        return $this->permissionRepository->delete($permission);
    }

    /**
     * Get permissions by module.
     */
    public function getModulePermissions(string $module)
    {
        return $this->permissionRepository->findByModule($module);
    }

    /**
     * Get paginated permissions.
     */
    public function getPaginatedPermissions(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
    ) {
        return $this->permissionRepository->paginate($perPage, $sortBy, $sortDirection, $search);
    }

    /**
     * Bulk create permissions.
     *
     * @param  array<int, string>  $names
     */
    public function createMultiplePermissions(array $names): void
    {
        $this->permissionRepository->createMultiple($names);
    }

    /**
     * Get permissions grouped by module.
     *
     * @return array<string, Collection>
     */
    public function getPermissionsGroupedByModule()
    {
        return $this->permissionRepository->groupedByModule();
    }

    /**
     * Seed default permissions from enum.
     */
    public function seedDefaultPermissions(): void
    {
        $this->createMultiplePermissions($this->getDefaultPermissions());
    }

    /**
     * Get default permissions array.
     *
     * @return array<int, string>
     */
    private function getDefaultPermissions(): array
    {
        return [
            // Product permissions
            'product.view', 'product.create', 'product.edit', 'product.delete', 'product.view-all',
            // Order permissions
            'order.view', 'order.create', 'order.edit', 'order.delete', 'order.view-all',
            // Inventory permissions
            'inventory.view', 'inventory.manage', 'inventory.adjust', 'inventory.view-all',
            // Payment permissions
            'payment.view', 'payment.manage', 'payment.approve', 'payment.view-all',
            // User permissions
            'user.view', 'user.create', 'user.edit', 'user.delete', 'user.activate', 'user.view-all',
            // Role & Permission permissions
            'role.view', 'role.create', 'role.edit', 'role.delete',
            'permission.view', 'permission.create', 'permission.edit', 'permission.delete',
        ];
    }
}
