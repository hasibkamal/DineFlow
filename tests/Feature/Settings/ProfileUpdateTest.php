<?php

use App\Models\User;
use App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\User\Enums\UserPermission;
use Spatie\Permission\Models\Permission;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('profile page lists the user\'s assigned roles with their type', function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    $user = User::factory()->core()->create();
    $user->assignRole(RolesEnum::SalesManager->value);

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $roles = collect($page->toArray()['props']['roles']);

        expect($roles)->toHaveCount(1);
        expect($roles->first()['name'])->toBe(RolesEnum::SalesManager->value);
        expect($roles->first()['type'])->toBe('core');
    });
});

test('profile page returns an empty roles list for a user with no assigned roles', function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        expect($page->toArray()['props']['roles'])->toBe([]);
    });
});

test('profile information can be updated without changing the email address', function () {
    $user = User::factory()->create();
    Permission::firstOrCreate(['name' => UserPermission::UserProfileEdit->value]);
    $user->givePermissionTo(UserPermission::UserProfileEdit->value);
    $originalEmail = $user->email;

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Test User');
    expect($user->email)->toBe($originalEmail);
    expect($user->email_verified_at)->not->toBeNull();
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('profile details can be updated', function () {
    $user = User::factory()->create();
    Permission::firstOrCreate(['name' => UserPermission::UserProfileEdit->value]);
    $user->givePermissionTo(UserPermission::UserProfileEdit->value);

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => $user->name,
            'designation' => 'Procurement Lead',
            'alternative_email' => 'alt@example.com',
            'alternative_phone' => '01700000000',
            'dob' => '1990-05-15',
            'blood_group' => 'O+',
            'address' => '12 Industrial Road',
            'post_code' => '1207',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $profile = $user->refresh()->profile;

    expect($profile->designation)->toBe('Procurement Lead');
    expect($profile->alternative_email)->toBe('alt@example.com');
    expect($profile->alternative_phone)->toBe('01700000000');
    expect($profile->dob->format('Y-m-d'))->toBe('1990-05-15');
    expect($profile->blood_group)->toBe('O+');
    expect($profile->address)->toBe('12 Industrial Road');
    expect($profile->post_code)->toBe('1207');
});

test('profile details are validated', function () {
    $user = User::factory()->create();
    Permission::firstOrCreate(['name' => UserPermission::UserProfileEdit->value]);
    $user->givePermissionTo(UserPermission::UserProfileEdit->value);

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => $user->name,
            'alternative_email' => 'not-an-email',
            'dob' => 'not-a-date',
            'blood_group' => 'Z+',
        ]);

    $response->assertSessionHasErrors(['alternative_email', 'dob', 'blood_group']);
});

test('profile page includes the user\'s profile details', function () {
    $user = User::factory()->create();
    Permission::firstOrCreate(['name' => UserPermission::UserProfileEdit->value]);
    $user->givePermissionTo(UserPermission::UserProfileEdit->value);
    $user->profile()->updateOrCreate([], ['designation' => 'Buyer', 'dob' => '1990-05-15']);

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertInertia(fn ($page) => $page
        ->where('profile.designation', 'Buyer')
        ->where('profile.dob', '1990-05-15')
    );
});

test('user can delete their account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'));

    $this->assertGuest();
    expect($user->fresh())->toBeNull();
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->delete(route('profile.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect(route('profile.edit'));

    expect($user->fresh())->not->toBeNull();
});
