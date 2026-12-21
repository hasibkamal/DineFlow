<?php

use App\Modules\Auth\Enums\PermissionEnum;
use App\Modules\Auth\Enums\RolesEnum;

/*
|--------------------------------------------------------------------------
| Admin Role → Permission Map
|--------------------------------------------------------------------------
|
| Admin roles run the restaurant from the admin, so each gets every
| permission. Consumed by RolesAndPermissionsSeeder.
|
*/

return [
    RolesEnum::SuperAdmin->value => PermissionEnum::all(),
    RolesEnum::Developer->value => PermissionEnum::all(),
    RolesEnum::Manager->value => PermissionEnum::all(),
];
