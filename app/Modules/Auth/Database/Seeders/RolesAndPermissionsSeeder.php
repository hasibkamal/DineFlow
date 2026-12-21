<?php

namespace App\Modules\Auth\Database\Seeders;

use App\Modules\Auth\Enums\PermissionEnum;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\User\Enums\UserType;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()['cache']->forget('spatie.permission.cache');

        $this->createPermissions();
        $this->createRoles();

        $this->assignRolePermissions('rbac.admin', UserType::Admin);
        $this->assignRolePermissions('rbac.staff', UserType::Staff);
    }

    /**
     * Create all permissions from every module's permission enum.
     */
    private function createPermissions(): void
    {
        foreach (PermissionEnum::all() as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }
    }

    /**
     * Create all roles from the RolesEnum, scoped to their user type.
     */
    private function createRoles(): void
    {
        foreach (RolesEnum::cases() as $roleCase) {
            Role::firstOrCreate(['name' => $roleCase->value, 'type' => $roleCase->type()->value]);
        }
    }

    /**
     * Assign permissions to every role of the given user type, per the
     * role → permission map in the given config key (see config/rbac/).
     */
    private function assignRolePermissions(string $configKey, UserType $type): void
    {
        foreach (config($configKey) as $roleName => $permissions) {
            $this->syncRole($roleName, $type, $permissions);
        }
    }

    /**
     * Sync the given permission values onto the seeded role matching this
     * role name and user type.
     *
     * @param  array<int, string>  $permissions
     */
    private function syncRole(string $roleName, UserType $type, array $permissions): void
    {
        $role = Role::where('name', $roleName)
            ->where('type', $type->value)
            ->first();

        $role?->syncPermissions(array_values(array_unique($permissions)));
    }
}
