<?php

use App\Models\User;
use App\Modules\User\Models\UserProfile;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    Permission::firstOrCreate(['name' => 'user.view']);
    Permission::firstOrCreate(['name' => 'user.view-all']);
    Permission::firstOrCreate(['name' => 'user.create']);
    Permission::firstOrCreate(['name' => 'user.edit']);
    Permission::firstOrCreate(['name' => 'user.delete']);
});

test('user without user permission cannot view any or a specific user profile', function () {
    $user = User::factory()->core()->create();
    $userProfile = UserProfile::factory()->create();

    expect($user->can('viewAny', UserProfile::class))->toBeFalse();
    expect($user->can('view', $userProfile))->toBeFalse();
});

test('core user with user view permission can view any user profile', function () {
    $user = User::factory()->core()->create();
    $user->givePermissionTo('user.view');
    $userProfile = UserProfile::factory()->create();

    expect($user->can('viewAny', UserProfile::class))->toBeTrue();
    expect($user->can('view', $userProfile))->toBeTrue();
});

test('customer user cannot view any user profiles', function () {
    $customer = User::factory()->customer()->create();
    $customer->givePermissionTo('user.view');

    $userProfile = UserProfile::factory()->create();

    expect($customer->can('viewAny', UserProfile::class))->toBeFalse();
    expect($customer->can('view', $userProfile))->toBeFalse();
});

test('core user with permission can create user profiles', function () {
    $user = User::factory()->core()->create();
    $user->givePermissionTo('user.create');

    expect($user->can('create', UserProfile::class))->toBeTrue();
});

test('customer cannot create user profiles', function () {
    $customer = User::factory()->customer()->create();
    $customer->givePermissionTo('user.create');

    expect($customer->can('create', UserProfile::class))->toBeFalse();
});

test('core user can update, delete, activate, deactivate, suspend any user profile', function () {
    $user = User::factory()->core()->create();
    $user->givePermissionTo(['user.edit', 'user.delete']);

    $userProfile = UserProfile::factory()->create();

    expect($user->can('update', $userProfile))->toBeTrue();
    expect($user->can('delete', $userProfile))->toBeTrue();
    expect($user->can('activate', $userProfile))->toBeTrue();
    expect($user->can('deactivate', $userProfile))->toBeTrue();
    expect($user->can('suspend', $userProfile))->toBeTrue();
});

test('customer cannot update, delete, activate, deactivate, suspend any user profiles', function () {
    $customer = User::factory()->customer()->create();
    $customer->givePermissionTo(['user.edit', 'user.delete']);

    $userProfile = UserProfile::factory()->create();

    expect($customer->can('update', $userProfile))->toBeFalse();
    expect($customer->can('delete', $userProfile))->toBeFalse();
    expect($customer->can('activate', $userProfile))->toBeFalse();
    expect($customer->can('deactivate', $userProfile))->toBeFalse();
    expect($customer->can('suspend', $userProfile))->toBeFalse();
});

test('core user can restore and force delete any user profile', function () {
    $user = User::factory()->core()->create();
    $user->givePermissionTo('user.delete');

    $userProfile = UserProfile::factory()->create();

    expect($user->can('restore', $userProfile))->toBeTrue();
    expect($user->can('forceDelete', $userProfile))->toBeTrue();
});

test('core user can bulk delete user profiles', function () {
    $user = User::factory()->core()->create();
    $user->givePermissionTo('user.delete');

    expect($user->can('deleteAny', UserProfile::class))->toBeTrue();
});

test('customer cannot bulk delete user profiles', function () {
    $customer = User::factory()->customer()->create();
    $customer->givePermissionTo('user.delete');

    expect($customer->can('deleteAny', UserProfile::class))->toBeFalse();
});
