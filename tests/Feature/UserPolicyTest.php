<?php

use App\Models\User;
use App\Modules\User\Enums\UserPermission;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    Permission::firstOrCreate(['name' => UserPermission::UserViewAll->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserView->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserEdit->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserDelete->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserActivate->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserDeactivate->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserSuspend->value]);
    Role::firstOrCreate(['name' => 'Super Admin', 'type' => 'admin']);
    Role::firstOrCreate(['name' => 'Manager', 'type' => 'admin']);
});

test('users can view themselves', function () {
    $user = User::factory()->admin()->create();

    expect($user->can('view', $user))->toBeTrue();
});

test('admin user with user.view-all can view any user', function () {
    $viewer = User::factory()->admin()->create();
    $target = User::factory()->admin()->create();
    $viewer->givePermissionTo(UserPermission::UserViewAll->value);

    expect($viewer->can('view', $target))->toBeTrue();
});

test('super admin can update any user with user.edit permission', function () {
    $superAdmin = User::factory()->admin()->create();
    $superAdmin->assignRole('Super Admin');
    $superAdmin->givePermissionTo(UserPermission::UserEdit->value);

    $adminTarget = User::factory()->admin()->create();
    $staffTarget = User::factory()->staff()->create();

    expect($superAdmin->can('update', $adminTarget))->toBeTrue();
    expect($superAdmin->can('update', $staffTarget))->toBeTrue();
});

test('a manager with user.edit can update admin and staff users', function () {
    $manager = User::factory()->admin()->create();
    $manager->assignRole('Manager');
    $manager->givePermissionTo(UserPermission::UserEdit->value);

    $adminTarget = User::factory()->admin()->create();
    $staffTarget = User::factory()->staff()->create();

    expect($manager->can('update', $adminTarget))->toBeTrue();
    expect($manager->can('update', $staffTarget))->toBeTrue();
});

test('users cannot delete themselves', function () {
    $user = User::factory()->admin()->create();
    $user->givePermissionTo(UserPermission::UserDelete->value);

    expect($user->can('delete', $user))->toBeFalse();
});

test('super admin can delete any user with user.delete permission', function () {
    $superAdmin = User::factory()->admin()->create();
    $superAdmin->assignRole('Super Admin');
    $superAdmin->givePermissionTo(UserPermission::UserDelete->value);

    $target = User::factory()->admin()->create();

    expect($superAdmin->can('delete', $target))->toBeTrue();
    expect($superAdmin->can('restore', $target))->toBeTrue();
    expect($superAdmin->can('forceDelete', $target))->toBeTrue();
});
