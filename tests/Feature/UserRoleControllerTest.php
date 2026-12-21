<?php

use App\Models\User;
use App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\CMS\Database\Factories\ConfigurationFactory;
use App\Modules\User\Enums\UserType;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);

    // HandleInertiaRequests shares site configuration on every request (even
    // redirects), so a row must exist or the middleware itself blows up.
    ConfigurationFactory::new()->create();
});

function actingAsUserRoleManager(): User
{
    $user = User::factory()->admin()->create();
    $user->assignRole(RolesEnum::Manager->value);

    return $user;
}

test('guests are redirected to login when accessing user roles index', function () {
    $response = $this->get(route('admin.user-roles.index'));
    $response->assertRedirect(route('login'));
});

test('users without an assignment scope cannot view the user roles index', function () {
    $this->actingAs(User::factory()->admin()->create());

    $response = $this->get(route('admin.user-roles.index'));
    $response->assertForbidden();
});

test('authorized users can view the user roles index with assigned roles', function () {
    $admin = actingAsUserRoleManager();
    $this->actingAs($admin);

    $target = User::factory()->admin()->create();
    $target->assignRole(RolesEnum::Manager->value);

    $response = $this->get(route('admin.user-roles.index', ['search' => $target->email]));

    $response->assertOk();
    $response->assertInertia(function ($page) use ($target) {
        $rows = collect($page->toArray()['props']['users']['data']);
        expect($rows)->toHaveCount(1);
        expect($rows->first()['email'])->toBe($target->email);
        expect(collect($rows->first()['roles'])->pluck('name'))->toContain(RolesEnum::Manager->value);
    });
});

test('authorized users can view a user roles show page with roles and permissions', function () {
    $this->actingAs(actingAsUserRoleManager());
    $target = User::factory()->admin()->create();
    $target->assignRole(RolesEnum::Manager->value);

    $response = $this->get(route('admin.user-roles.show', $target));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $props = $page->toArray()['props']['user'];
        expect(collect($props['roles'])->pluck('name'))->toContain(RolesEnum::Manager->value);
        expect($props['permissions'])->not->toBeEmpty();
    });
});

test('the show page only surfaces permissions granted via the user\'s roles', function () {
    $this->actingAs(actingAsUserRoleManager());
    $target = User::factory()->staff()->create();
    $target->assignRole(RolesEnum::Staff->value);
    $target->givePermissionTo('user.activate');

    $response = $this->get(route('admin.user-roles.show', $target));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $props = $page->toArray()['props']['user'];
        expect(collect($props['permissions'])->pluck('name'))->not->toContain('user.activate');
    });
});

test('authorized users can view the assign roles form for a user', function () {
    $this->actingAs(actingAsUserRoleManager());
    $target = User::factory()->admin()->create();

    $response = $this->get(route('admin.user-roles.edit', $target));
    $response->assertOk();
});

test('authorized users can sync roles for a user, replacing the previous set', function () {
    $this->actingAs(actingAsUserRoleManager());
    Role::create(['name' => 'Head Chef', 'type' => UserType::Admin->value]);
    $target = User::factory()->admin()->create();
    $target->assignRole(RolesEnum::Manager->value);

    $response = $this->put(route('admin.user-roles.update', $target), [
        'roles' => ['Head Chef'],
    ]);

    $response->assertRedirect(route('admin.user-roles.index'));
    $target->refresh();
    expect($target->hasRole(RolesEnum::Manager->value))->toBeFalse();
    expect($target->hasRole('Head Chef'))->toBeTrue();
});

test('users without an assignment scope cannot sync roles for another user', function () {
    $this->actingAs(User::factory()->admin()->create());
    $target = User::factory()->admin()->create();

    $response = $this->put(route('admin.user-roles.update', $target), [
        'roles' => [RolesEnum::Manager->value],
    ]);

    $response->assertForbidden();
});

describe('Super Admin and Developer', function () {
    // A role's type must always match the target's own user type — this holds even
    // for an unrestricted actor, since it's a property of the target, not a
    // privilege of the actor. Unrestricted does not let mismatched role types through.
    test('can assign Super Admin and Developer roles to an admin user', function (string $actorRole, string $roleToAssign) {
        $actor = User::factory()->admin()->create();
        $actor->assignRole($actorRole);
        $this->actingAs($actor);

        $target = User::factory()->admin()->create();

        $response = $this->put(route('admin.user-roles.update', $target), [
            'roles' => [$roleToAssign],
        ]);

        $response->assertRedirect(route('admin.user-roles.index'));
        expect($target->refresh()->hasRole($roleToAssign))->toBeTrue();
    })->with([
        'Super Admin assigning Super Admin' => [RolesEnum::SuperAdmin->value, RolesEnum::SuperAdmin->value],
        'Super Admin assigning Developer' => [RolesEnum::SuperAdmin->value, RolesEnum::Developer->value],
        'Developer assigning Super Admin' => [RolesEnum::Developer->value, RolesEnum::SuperAdmin->value],
        'Developer assigning Developer' => [RolesEnum::Developer->value, RolesEnum::Developer->value],
    ]);
});

describe('Manager', function () {
    test('can assign an admin role to an admin user', function () {
        $this->actingAs(actingAsUserRoleManager());
        $target = User::factory()->admin()->create();

        $response = $this->put(route('admin.user-roles.update', $target), [
            'roles' => [RolesEnum::Manager->value],
        ]);

        $response->assertRedirect(route('admin.user-roles.index'));
        expect($target->refresh()->hasRole(RolesEnum::Manager->value))->toBeTrue();
    });

    test('cannot assign Super Admin or Developer despite both being admin roles', function (string $restrictedRole) {
        $this->actingAs(actingAsUserRoleManager());
        $target = User::factory()->admin()->create();

        $response = $this->put(route('admin.user-roles.update', $target), [
            'roles' => [$restrictedRole],
        ]);

        $response->assertSessionHasErrors('roles');
        expect($target->refresh()->hasRole($restrictedRole))->toBeFalse();
    })->with([
        'Super Admin' => [RolesEnum::SuperAdmin->value],
        'Developer' => [RolesEnum::Developer->value],
    ]);

    test('can assign the Staff role to a staff user, but not to an admin user', function () {
        $this->actingAs(actingAsUserRoleManager());
        $staff = User::factory()->staff()->create();
        $admin = User::factory()->admin()->create();

        $this->put(route('admin.user-roles.update', $staff), [
            'roles' => [RolesEnum::Staff->value],
        ])->assertRedirect(route('admin.user-roles.index'));
        expect($staff->refresh()->hasRole(RolesEnum::Staff->value))->toBeTrue();

        $this->put(route('admin.user-roles.update', $admin), [
            'roles' => [RolesEnum::Staff->value],
        ])->assertSessionHasErrors('roles');
        expect($admin->refresh()->hasRole(RolesEnum::Staff->value))->toBeFalse();
    });

    test('does not see Super Admin or Developer among assignable roles', function () {
        $this->actingAs(actingAsUserRoleManager());

        $response = $this->get(route('admin.user-roles.index'));

        $response->assertOk();
        $response->assertInertia(function ($page) {
            $names = collect($page->toArray()['props']['roles'])->pluck('name');
            expect($names)->not->toContain(RolesEnum::SuperAdmin->value, RolesEnum::Developer->value);
        });
    });
});
