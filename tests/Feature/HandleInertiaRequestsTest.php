<?php

use App\Models\User;
use App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder;
use App\Modules\Auth\Enums\RolesEnum;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('authenticated users get the permission names granted via their role in the auth.permissions shared prop', function () {
    $user = User::factory()->core()->create();
    $user->assignRole(RolesEnum::SalesManager->value);
    $this->actingAs($user);

    $response = $this->get(route('profile.edit'));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $permissions = collect($page->toArray()['props']['auth']['permissions']);

        expect($permissions)->toContain('order.view', 'product.view');
        expect($permissions)->not->toContain('user-roles.access');
    });
});

test('a user with no role-assignment scope does not get the user-roles.access capability flag', function () {
    $user = User::factory()->core()->create();
    $this->actingAs($user);

    $response = $this->get(route('profile.edit'));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $permissions = collect($page->toArray()['props']['auth']['permissions']);

        expect($permissions)->not->toContain('user-roles.access');
    });
});

test('the auth.user shared prop includes the user\'s profile relation', function () {
    $user = User::factory()->core()->create();
    $user->profile->update(['dob' => '1990-05-15', 'city' => 'Dhaka', 'country' => 'Bangladesh']);
    $this->actingAs($user);

    $response = $this->get(route('profile.edit'));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $profile = $page->toArray()['props']['auth']['user']['profile'];

        expect($profile['dob'])->toBe('1990-05-15');
        expect($profile['city'])->toBe('Dhaka');
        expect($profile['country'])->toBe('Bangladesh');
    });
});
