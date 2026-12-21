<?php

use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\User\Enums\UserPermission;

/*
|--------------------------------------------------------------------------
| Staff Role → Permission Map
|--------------------------------------------------------------------------
|
| Staff use the staff ordering screen, which needs no admin permissions,
| and manage their own profile and sign-in security.
| Consumed by RolesAndPermissionsSeeder.
|
*/

return [
    RolesEnum::Staff->value => [
        UserPermission::UserProfileEdit->value,
        UserPermission::UserSecurity->value,
    ],
];
