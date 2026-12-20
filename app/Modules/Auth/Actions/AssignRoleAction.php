<?php

namespace App\Modules\Auth\Actions;

use App\Models\User;
use App\Modules\Auth\Events\RoleAssigned;

/**
 * Assign Role Action.
 *
 * Single-purpose action: Assign a role to a user.
 */
class AssignRoleAction
{
    /**
     * Execute the action.
     *
     * @param  string|array<int, string>  $roles
     */
    public function execute(User $user, string|array $roles): void
    {
        $user->assignRole($roles);

        $roleNames = is_array($roles) ? $roles : [$roles];
        foreach ($roleNames as $role) {
            RoleAssigned::dispatch($user, $role);
        }
    }
}
