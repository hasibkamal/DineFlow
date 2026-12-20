<?php

use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\User\Enums\UserType;

return [
    [
        'name' => 'Super Admin',
        'email' => 'superadmin@ib.com',
        'password' => 'password',
        'type' => UserType::Core->value,
        'role' => RolesEnum::SuperAdmin->value,
    ],
    [
        'name' => 'Developer',
        'email' => 'developer@ib.com',
        'password' => 'password',
        'type' => UserType::Core->value,
        'role' => RolesEnum::Developer->value,
    ]
];
