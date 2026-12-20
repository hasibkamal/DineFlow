<?php

use App\Models\User;
use App\Modules\User\Enums\UserPermission;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    Permission::firstOrCreate(['name' => UserPermission::UserViewAll->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserView->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserEdit->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserDelete->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserActivate->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserDeactivate->value]);
    Permission::firstOrCreate(['name' => UserPermission::UserSuspend->value]);
});

test('users can view themselves', function () {
    $user = User::factory()->core()->create();

    expect($user->can('view', $user))->toBeTrue();
});

test('core user with user.view-all can view any user', function () {
    $viewer = User::factory()->core()->create();
    $target = User::factory()->core()->create();
    $viewer->givePermissionTo(UserPermission::UserViewAll->value);

    expect($viewer->can('view', $target))->toBeTrue();
});

test('super admin can update any user with user.edit permission', function () {
    $superAdmin = User::factory()->core()->create();
    $superAdmin->assignRole('Super Admin');
    $superAdmin->givePermissionTo(UserPermission::UserEdit->value);

    $coreTarget = User::factory()->core()->create();
    $vendorTarget = User::factory()->vendor()->create();
    $companyTarget = User::factory()->company()->create();

    expect($superAdmin->can('update', $coreTarget))->toBeTrue();
    expect($superAdmin->can('update', $vendorTarget))->toBeTrue();
    expect($superAdmin->can('update', $companyTarget))->toBeTrue();
});

test('admin cannot update users outside core type with user.edit permission', function () {
    $admin = User::factory()->core()->create();
    $admin->assignRole('Admin');
    $admin->givePermissionTo(UserPermission::UserEdit->value);

    $coreTarget = User::factory()->core()->create();
    $vendorTarget = User::factory()->vendor()->create();
    $companyTarget = User::factory()->company()->create();

    expect($admin->can('update', $coreTarget))->toBeTrue();
    expect($admin->can('update', $vendorTarget))->toBeFalse();
    expect($admin->can('update', $companyTarget))->toBeFalse();
});

test('users cannot delete themselves', function () {
    $user = User::factory()->core()->create();
    $user->givePermissionTo(UserPermission::UserDelete->value);

    expect($user->can('delete', $user))->toBeFalse();
});

test('super admin can delete any user with user.delete permission', function () {
    $superAdmin = User::factory()->core()->create();
    $superAdmin->assignRole('Super Admin');
    $superAdmin->givePermissionTo(UserPermission::UserDelete->value);

    $target = User::factory()->core()->create();

    expect($superAdmin->can('delete', $target))->toBeTrue();
    expect($superAdmin->can('restore', $target))->toBeTrue();
    expect($superAdmin->can('forceDelete', $target))->toBeTrue();
});
