<?php

use App\Models\User;
use App\Modules\Auth\Database\Seeders\RolesAndPermissionsSeeder;
use App\Modules\Auth\Enums\RolesEnum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);
});

function actingAsPermissionAdmin(): User
{
    $user = User::factory()->create();
    $user->assignRole(RolesEnum::Manager->value);

    return $user;
}

test('guests are redirected to login when accessing permissions index', function () {
    $response = $this->get(route('admin.permissions.index'));
    $response->assertRedirect(route('login'));
});

test('users without permission.view cannot view permissions index', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->get(route('admin.permissions.index'));
    $response->assertForbidden();
});

test('authorized users can view permissions index', function () {
    $this->actingAs(actingAsPermissionAdmin());

    $response = $this->get(route('admin.permissions.index'));
    $response->assertOk();
});

test('authorized users can view a permission show page with its assigned roles', function () {
    $this->actingAs(actingAsPermissionAdmin());
    $permission = Permission::where('name', 'product.view')->first();

    $response = $this->get(route('admin.permissions.show', $permission));
    $response->assertOk();
});

test('authorized users can store a new permission', function () {
    $this->actingAs(actingAsPermissionAdmin());

    $response = $this->post(route('admin.permissions.store'), [
        'name' => 'reports.export',
    ]);

    $response->assertRedirect(route('admin.permissions.index'));
    $this->assertDatabaseHas('permissions', ['name' => 'reports.export']);
});

test('authorized users can update a permission', function () {
    $this->actingAs(actingAsPermissionAdmin());
    $permission = Permission::create(['name' => 'temp.permission']);

    $response = $this->put(route('admin.permissions.update', $permission), [
        'name' => 'temp.permission.updated',
    ]);

    $response->assertRedirect(route('admin.permissions.index'));
    $this->assertDatabaseHas('permissions', ['id' => $permission->id, 'name' => 'temp.permission.updated']);
});

test('authorized users can delete an unused permission', function () {
    $this->actingAs(actingAsPermissionAdmin());
    $permission = Permission::create(['name' => 'disposable.permission']);

    $response = $this->delete(route('admin.permissions.destroy', $permission));

    $response->assertRedirect(route('admin.permissions.index'));
    $this->assertDatabaseMissing('permissions', ['id' => $permission->id]);
});

test('a permission assigned to a role cannot be deleted', function () {
    $this->actingAs(actingAsPermissionAdmin());
    $permission = Permission::create(['name' => 'attached.permission']);
    $role = Role::create(['name' => 'Holder Role']);
    $role->givePermissionTo($permission);

    $response = $this->delete(route('admin.permissions.destroy', $permission));

    $response->assertSessionHasErrors('permission');
    $this->assertDatabaseHas('permissions', ['id' => $permission->id]);
});
