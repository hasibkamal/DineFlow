<?php

namespace App\Modules\Auth\Actions;

use Spatie\Permission\Models\Role;

/**
 * Sync Permission Action.
 *
 * Single-purpose action: Synchronize permissions for a role.
 */
class SyncPermissionAction
{
    /**
     * Execute the action.
     *
     * @param  array<int, string|int>  $permissions
     */
    public function execute(Role $role, array $permissions): void
    {
        $role->syncPermissions($permissions);
    }
}
