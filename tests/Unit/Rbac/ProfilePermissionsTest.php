<?php

use App\Modules\User\Enums\UserPermission;

dataset('rbac role maps', [
    'admin' => fn () => require __DIR__.'/../../../config/rbac/admin.php',
    'staff' => fn () => require __DIR__.'/../../../config/rbac/staff.php',
]);

test('every role is granted the profile edit and security permissions', function (array $roleMap) {
    expect($roleMap)->not->toBeEmpty();

    foreach ($roleMap as $role => $permissions) {
        expect($permissions)
            ->toContain(UserPermission::UserProfileEdit->value, UserPermission::UserSecurity->value);
    }
})->with('rbac role maps');
