<?php

use App\Modules\Auth\Enums\PermissionEnum;
use App\Modules\Auth\Enums\RolesEnum;

/*
|--------------------------------------------------------------------------
| Core Role → Permission Map
|--------------------------------------------------------------------------
|
| Core roles get the broadest permissions — full admin coverage for
| Super Admin/Admin/Developer, module-wide coverage for functional leads.
| Consumed by CoreRolePermissionSeeder.
|
*/

return [
    RolesEnum::SuperAdmin->value => PermissionEnum::all(),
    RolesEnum::Admin->value => PermissionEnum::all(),
    RolesEnum::Developer->value => PermissionEnum::all(),
];
