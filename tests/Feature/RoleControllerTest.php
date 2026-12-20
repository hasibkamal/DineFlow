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

function actingAsRoleAdmin(): User
{
    $user = User::factory()->create();
    $user->assignRole(RolesEnum::Admin->value);

    return $user;
}

/**
 * Role definitions (create/update/delete) are managed exclusively by Super
 * Admin/Developer — even Admin cannot manage them, only view/assign core-type
 * roles. Tests that exercise generic CRUD (not Admin's own restrictions) act
 * as this user instead.
 */
function actingAsSuperAdmin(): User
{
    $user = User::factory()->core()->create();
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
    $this->actingAs(actingAsRoleAdmin());

    $response = $this->get(route('admin.roles.index'));
    $response->assertOk();
});

test('authorized users can view the create role form', function () {
    $this->actingAs(actingAsRoleAdmin());

    $response = $this->get(route('admin.roles.create'));
    $response->assertOk();
});

test('authorized users can store a new role with permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $permission = Permission::where('name', 'product.view')->first();

    $response = $this->post(route('admin.roles.store'), [
        'name' => 'Warehouse Staff',
        'type' => UserType::Core->value,
        'permissions' => [$permission->id],
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    $this->assertDatabaseHas('roles', ['name' => 'Warehouse Staff', 'type' => UserType::Core->value]);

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
    $unrestricted = User::factory()->core()->create();
    $unrestricted->assignRole(RolesEnum::SuperAdmin->value);
    $this->actingAs($unrestricted);

    Role::create(['name' => 'Company Rep', 'type' => UserType::Company->value]);
    Role::create(['name' => 'Vendor Rep', 'type' => UserType::Vendor->value]);

    $response = $this->get(route('admin.roles.index', ['type' => UserType::Company->value]));

    $response->assertOk();
    $names = collect($response->viewData('page')['props']['roles']['data'])->pluck('name');
    expect($names)->toContain('Company Rep');
    expect($names)->not->toContain('Vendor Rep');
});

test('assigning permissions never writes to model_has_permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $permission = Permission::where('name', 'product.view')->first();

    $this->post(route('admin.roles.store'), [
        'name' => 'Direct Assignment Check',
        'type' => UserType::Core->value,
        'permissions' => [$permission->id],
    ]);

    expect(DB::table('model_has_permissions')->count())->toBe(0);
});

test('authorized users can view a role show page with its assigned permissions', function () {
    $this->actingAs(actingAsRoleAdmin());
    $role = Role::where('name', RolesEnum::SalesManager->value)->first();

    $response = $this->get(route('admin.roles.show', $role));
    $response->assertOk();
});

test('updating a role without a permissions field does not remove its existing permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $permission = Permission::where('name', 'order.view')->first();
    $role = Role::create(['name' => 'Temp Role', 'type' => UserType::Core->value]);
    $role->givePermissionTo($permission);

    $response = $this->put(route('admin.roles.update', $role), [
        'name' => 'Renamed Role',
        'type' => UserType::Core->value,
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    expect($role->refresh()->permissions->pluck('name'))->toContain('order.view');
});

test('authorized users can view the edit role form', function () {
    $this->actingAs(actingAsRoleAdmin());
    $role = Role::where('name', RolesEnum::SalesManager->value)->first();

    $response = $this->get(route('admin.roles.edit', $role));
    $response->assertOk();
});

test('authorized users can update a role and its permissions', function () {
    $this->actingAs(actingAsSuperAdmin());
    $role = Role::create(['name' => 'Temp Role', 'type' => UserType::Core->value]);
    $permission = Permission::where('name', 'order.view')->first();

    $response = $this->put(route('admin.roles.update', $role), [
        'name' => 'Updated Role',
        'type' => UserType::Core->value,
        'permissions' => [$permission->id],
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    $this->assertDatabaseHas('roles', ['id' => $role->id, 'name' => 'Updated Role', 'type' => UserType::Core->value]);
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
        $actor = User::factory()->core()->create();
        $actor->assignRole($actorRole);
        $this->actingAs($actor);

        $response = $this->get(route('admin.roles.index'));

        $response->assertOk();
        $response->assertInertia(function ($page) {
            $types = collect($page->toArray()['props']['types'])->pluck('value')->sort()->values();
            expect($types->all())->toBe(['company', 'core', 'customer', 'vendor']);
        });
    })->with([
        'Super Admin' => [RolesEnum::SuperAdmin->value],
        'Developer' => [RolesEnum::Developer->value],
    ]);

    test('only super admin and developer can create, update, and delete roles', function (string $actorRole) {
        $actor = User::factory()->core()->create();
        $actor->assignRole($actorRole);
        $this->actingAs($actor);

        $this->post(route('admin.roles.store'), [
            'name' => 'Parametrized Role',
            'type' => UserType::Core->value,
        ])->assertRedirect(route('admin.roles.index'));
        $role = Role::where('name', 'Parametrized Role')->first();
        expect($role)->not->toBeNull();

        $this->put(route('admin.roles.update', $role), [
            'name' => 'Parametrized Role Renamed',
            'type' => UserType::Core->value,
        ])->assertRedirect(route('admin.roles.index'));
        expect($role->refresh()->name)->toBe('Parametrized Role Renamed');

        $this->delete(route('admin.roles.destroy', $role))->assertRedirect(route('admin.roles.index'));
        $this->assertDatabaseMissing('roles', ['id' => $role->id]);
    })->with([
        'Super Admin' => [RolesEnum::SuperAdmin->value],
        'Developer' => [RolesEnum::Developer->value],
    ]);

    test('admin only ever sees core-type roles, regardless of the type query param', function () {
        $this->actingAs(actingAsRoleAdmin());
        Role::create(['name' => 'Company Rep', 'type' => UserType::Company->value]);

        $response = $this->get(route('admin.roles.index', ['type' => UserType::Company->value]));

        $response->assertOk();
        $response->assertInertia(function ($page) {
            $names = collect($page->toArray()['props']['roles']['data'])->pluck('name');
            $types = collect($page->toArray()['props']['types'])->pluck('value');

            expect($names)->not->toContain('Company Rep');
            expect($types->all())->toBe(['core']);
        });
    });

    test('admin cannot create a role of any type, including core', function () {
        $this->actingAs(actingAsRoleAdmin());

        $response = $this->post(route('admin.roles.store'), [
            'name' => 'Sneaky Role',
            'type' => UserType::Company->value,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseMissing('roles', ['name' => 'Sneaky Role']);

        $response = $this->post(route('admin.roles.store'), [
            'name' => 'Core Role Attempt',
            'type' => UserType::Core->value,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseMissing('roles', ['name' => 'Core Role Attempt']);
    });

    test('admin cannot update a role of any type, including core', function () {
        $this->actingAs(actingAsRoleAdmin());
        $role = Role::create(['name' => 'Temp Role', 'type' => UserType::Core->value]);

        $response = $this->put(route('admin.roles.update', $role), [
            'name' => 'Temp Role',
            'type' => UserType::Vendor->value,
        ]);

        $response->assertForbidden();
        expect($role->refresh()->type)->toBe(UserType::Core->value);
    });

    test('admin cannot delete a role of any type, including core, despite holding role.delete permission', function () {
        $this->actingAs(actingAsRoleAdmin());
        $companyRole = Role::create(['name' => 'Disposable Company Role', 'type' => UserType::Company->value]);
        $coreRole = Role::create(['name' => 'Disposable Core Role', 'type' => UserType::Core->value]);

        $this->delete(route('admin.roles.destroy', $companyRole))->assertForbidden();
        $this->assertDatabaseHas('roles', ['id' => $companyRole->id]);

        $this->delete(route('admin.roles.destroy', $coreRole))->assertForbidden();
        $this->assertDatabaseHas('roles', ['id' => $coreRole->id]);
    });

    test('admin cannot open a non-core role show or edit page', function () {
        $this->actingAs(actingAsRoleAdmin());
        $companyRole = Role::create(['name' => 'Disposable Company Role', 'type' => UserType::Company->value]);

        $this->get(route('admin.roles.show', $companyRole))->assertForbidden();
        $this->get(route('admin.roles.edit', $companyRole))->assertForbidden();
    });

    test('RoleService::visibleRoleType() confines an admin to core roles and leaves super admin and developer unrestricted', function () {
        $service = app(RoleService::class);

        expect($service->visibleRoleType(actingAsRoleAdmin()))->toBe('core');

        $superAdmin = actingAsSuperAdmin();
        expect($service->visibleRoleType($superAdmin))->toBeNull();

        $developer = User::factory()->core()->create();
        $developer->assignRole(RolesEnum::Developer->value);
        expect($service->visibleRoleType($developer))->toBeNull();
    });
});
