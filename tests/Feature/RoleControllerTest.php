<?php

use App\Models\User;
use App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\Auth\Services\RoleService;
use App\Modules\User\Enums\UserType;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);
});

function actingAsManager(): User
{
    $user = User::factory()->admin()->create();
    $user->assignRole(RolesEnum::Manager->value);

    return $user;
}

/**
 * Role definitions (create/update/delete) are managed exclusively by Super
 * Admin/Developer — a Manager can only view and assign roles. Tests that
 * exercise generic CRUD (not the Manager's own restrictions) act as this
 * user instead.
 */
function actingAsSuperAdmin(): User
{
    $user = User::factory()->admin()->create();
    $user->assignRole(RolesEnum::SuperAdmin->value);

    return $user;
}

test('guests are redirected to login when accessing roles index', function () {
    $response = $this->get(route('admin.roles.index'));
    $response->assertRedirect(route('login'));
});

test('users without role.view permission cannot view roles index', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->get(route('admin.roles.index'));
    $response->assertForbidden();
});

test('authorized users can view roles index', function () {
    $this->actingAs(actingAsManager());

    $response = $this->get(route('admin.roles.index'));
    $response->assertOk();
});

test('authorized users can view the create role form', function () {
    $this->actingAs(actingAsManager());

    $response = $this->get(route('admin.roles.create'));
    $response->assertOk();
});

test('authorized users can store a new role with permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $permission = Permission::where('name', 'product.view')->first();

    $response = $this->post(route('admin.roles.store'), [
        'name' => 'Warehouse Staff',
        'type' => UserType::Admin->value,
        'permissions' => [$permission->id],
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    $this->assertDatabaseHas('roles', ['name' => 'Warehouse Staff', 'type' => UserType::Admin->value]);

    $role = Role::where('name', 'Warehouse Staff')->first();
    expect($role->permissions->pluck('name'))->toContain('product.view');
});

test('a role cannot be stored without a type', function () {
    $this->actingAs(actingAsSuperAdmin());

    $response = $this->post(route('admin.roles.store'), [
        'name' => 'Missing Type Role',
    ]);

    $response->assertSessionHasErrors('type');
    $this->assertDatabaseMissing('roles', ['name' => 'Missing Type Role']);
});

test('roles can be filtered by type', function () {
    $unrestricted = User::factory()->admin()->create();
    $unrestricted->assignRole(RolesEnum::SuperAdmin->value);
    $this->actingAs($unrestricted);

    Role::create(['name' => 'Head Chef', 'type' => UserType::Admin->value]);
    Role::create(['name' => 'Runner', 'type' => UserType::Staff->value]);

    $response = $this->get(route('admin.roles.index', ['type' => UserType::Staff->value]));

    $response->assertOk();
    $names = collect($response->viewData('page')['props']['roles']['data'])->pluck('name');
    expect($names)->toContain('Runner');
    expect($names)->not->toContain('Head Chef');
});

test('assigning permissions never writes to model_has_permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $permission = Permission::where('name', 'product.view')->first();

    $this->post(route('admin.roles.store'), [
        'name' => 'Direct Assignment Check',
        'type' => UserType::Admin->value,
        'permissions' => [$permission->id],
    ]);

    expect(DB::table('model_has_permissions')->count())->toBe(0);
});

test('authorized users can view a role show page with its assigned permissions', function () {
    $this->actingAs(actingAsManager());
    $role = Role::where('name', RolesEnum::Manager->value)->first();

    $response = $this->get(route('admin.roles.show', $role));
    $response->assertOk();
});

test('updating a role without a permissions field does not remove its existing permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $permission = Permission::where('name', 'order.view')->first();
    $role = Role::create(['name' => 'Temp Role', 'type' => UserType::Admin->value]);
    $role->givePermissionTo($permission);

    $response = $this->put(route('admin.roles.update', $role), [
        'name' => 'Renamed Role',
        'type' => UserType::Admin->value,
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    expect($role->refresh()->permissions->pluck('name'))->toContain('order.view');
});

test('authorized users can view the edit role form', function () {
    $this->actingAs(actingAsManager());
    $role = Role::where('name', RolesEnum::Manager->value)->first();

    $response = $this->get(route('admin.roles.edit', $role));
    $response->assertOk();
});

test('authorized users can update a role and its permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $role = Role::create(['name' => 'Temp Role', 'type' => UserType::Admin->value]);
    $permission = Permission::where('name', 'order.view')->first();

    $response = $this->put(route('admin.roles.update', $role), [
        'name' => 'Updated Role',
        'type' => UserType::Admin->value,
        'permissions' => [$permission->id],
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    $this->assertDatabaseHas('roles', ['id' => $role->id, 'name' => 'Updated Role', 'type' => UserType::Admin->value]);
    expect($role->refresh()->permissions->pluck('name'))->toContain('order.view');
});

test('authorized users can delete a role that has no users assigned', function () {
    $this->actingAs(actingAsSuperAdmin());
    $role = Role::create(['name' => 'Disposable Role']);

    $response = $this->delete(route('admin.roles.destroy', $role));

    $response->assertRedirect(route('admin.roles.index'));
    $this->assertDatabaseMissing('roles', ['id' => $role->id]);
});

test('the super admin role cannot be deleted', function () {
    $this->actingAs(actingAsSuperAdmin());
    $superAdmin = Role::where('name', RolesEnum::SuperAdmin->value)->first();

    $response = $this->delete(route('admin.roles.destroy', $superAdmin));

    $response->assertSessionHasErrors('role');
    $this->assertDatabaseHas('roles', ['id' => $superAdmin->id]);
});

test('a role assigned to users cannot be deleted', function () {
    $this->actingAs(actingAsSuperAdmin());
    $role = Role::create(['name' => 'Assigned Role']);
    $otherUser = User::factory()->create();
    $otherUser->assignRole($role);

    $response = $this->delete(route('admin.roles.destroy', $role));

    $response->assertSessionHasErrors('role');
    $this->assertDatabaseHas('roles', ['id' => $role->id]);
});

describe('role type visibility', function () {
    test('users without an assignment scope cannot view the roles index or create form', function () {
        $this->actingAs(User::factory()->create());

        $this->get(route('admin.roles.index'))->assertForbidden();
        $this->get(route('admin.roles.create'))->assertForbidden();
    });

    test('super admin and developer see every role type and can filter across types', function (string $actorRole) {
        $actor = User::factory()->admin()->create();
        $actor->assignRole($actorRole);
        $this->actingAs($actor);

        $response = $this->get(route('admin.roles.index'));

        $response->assertOk();
        $response->assertInertia(function ($page) {
            $types = collect($page->toArray()['props']['types'])->pluck('value')->sort()->values();
            expect($types->all())->toBe(['admin', 'staff']);
        });
    })->with([
        'Super Admin' => [RolesEnum::SuperAdmin->value],
        'Developer' => [RolesEnum::Developer->value],
    ]);

    test('only super admin and developer can create, update, and delete roles', function (string $actorRole) {
        $actor = User::factory()->admin()->create();
        $actor->assignRole($actorRole);
        $this->actingAs($actor);

        $this->post(route('admin.roles.store'), [
            'name' => 'Parametrized Role',
            'type' => UserType::Admin->value,
        ])->assertRedirect(route('admin.roles.index'));
        $role = Role::where('name', 'Parametrized Role')->first();
        expect($role)->not->toBeNull();

        $this->put(route('admin.roles.update', $role), [
            'name' => 'Parametrized Role Renamed',
            'type' => UserType::Admin->value,
        ])->assertRedirect(route('admin.roles.index'));
        expect($role->refresh()->name)->toBe('Parametrized Role Renamed');

        $this->delete(route('admin.roles.destroy', $role))->assertRedirect(route('admin.roles.index'));
        $this->assertDatabaseMissing('roles', ['id' => $role->id]);
    })->with([
        'Super Admin' => [RolesEnum::SuperAdmin->value],
        'Developer' => [RolesEnum::Developer->value],
    ]);

    test('a manager sees both admin and staff roles', function () {
        $this->actingAs(actingAsManager());
        Role::create(['name' => 'Runner', 'type' => UserType::Staff->value]);

        $response = $this->get(route('admin.roles.index'));

        $response->assertOk();
        $response->assertInertia(function ($page) {
            $names = collect($page->toArray()['props']['roles']['data'])->pluck('name');
            $types = collect($page->toArray()['props']['types'])->pluck('value')->sort()->values();

            expect($names)->toContain('Runner', RolesEnum::Manager->value);
            expect($types->all())->toBe(['admin', 'staff']);
        });
    });

    test('a manager cannot create a role of either type', function () {
        $this->actingAs(actingAsManager());

        $response = $this->post(route('admin.roles.store'), [
            'name' => 'Sneaky Role',
            'type' => UserType::Staff->value,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseMissing('roles', ['name' => 'Sneaky Role']);

        $response = $this->post(route('admin.roles.store'), [
            'name' => 'Admin Role Attempt',
            'type' => UserType::Admin->value,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseMissing('roles', ['name' => 'Admin Role Attempt']);
    });

    test('a manager cannot update a role', function () {
        $this->actingAs(actingAsManager());
        $role = Role::create(['name' => 'Temp Role', 'type' => UserType::Admin->value]);

        $response = $this->put(route('admin.roles.update', $role), [
            'name' => 'Temp Role',
            'type' => UserType::Staff->value,
        ]);

        $response->assertForbidden();
        expect($role->refresh()->type)->toBe(UserType::Admin->value);
    });

    test('a manager cannot delete a role of either type, despite holding role.delete permission', function () {
        $this->actingAs(actingAsManager());
        $staffRole = Role::create(['name' => 'Disposable Staff Role', 'type' => UserType::Staff->value]);
        $adminRole = Role::create(['name' => 'Disposable Admin Role', 'type' => UserType::Admin->value]);

        $this->delete(route('admin.roles.destroy', $staffRole))->assertForbidden();
        $this->assertDatabaseHas('roles', ['id' => $staffRole->id]);

        $this->delete(route('admin.roles.destroy', $adminRole))->assertForbidden();
        $this->assertDatabaseHas('roles', ['id' => $adminRole->id]);
    });

    test('a manager can open a staff role\'s show and edit pages', function () {
        $this->actingAs(actingAsManager());
        $staffRole = Role::where('name', RolesEnum::Staff->value)->sole();

        $this->get(route('admin.roles.show', $staffRole))->assertOk();
        $this->get(route('admin.roles.edit', $staffRole))->assertOk();
    });

    test('RoleService::visibleRoleType() leaves managers, super admin and developer unrestricted', function () {
        $service = app(RoleService::class);

        expect($service->visibleRoleType(actingAsManager()))->toBeNull();

        $superAdmin = actingAsSuperAdmin();
        expect($service->visibleRoleType($superAdmin))->toBeNull();

        $developer = User::factory()->admin()->create();
        $developer->assignRole(RolesEnum::Developer->value);
        expect($service->visibleRoleType($developer))->toBeNull();
    });
});
