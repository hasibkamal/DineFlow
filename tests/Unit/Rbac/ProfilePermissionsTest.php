<?php

use App\Modules\User\Enums\UserPermission;

dataset('rbac role maps', [
    'core' => fn () => require __DIR__.'/../../../config/rbac/core.php',
]);

test('every role is granted the profile edit and security permissions', function (array $roleMap) {
    expect($roleMap)->not->toBeEmpty();

    foreach ($roleMap as $role => $permissions) {
        expect($permissions)
            ->toContain(UserPermission::UserProfileEdit->value, UserPermission::UserSecurity->value);
    }
})->with('rbac role maps');
