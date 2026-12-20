<?php

use App\Models\User;
use App\Modules\Auth\Enums\PermissionEnum;
use App\Modules\CMS\Enums\CmsPermission;
use App\Modules\CMS\Enums\TableStatus;
use App\Modules\CMS\Models\Table;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(tablePermissions())->each(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
});

/**
 * @return list<string>
 */
function tablePermissions(): array
{
    return [
        CmsPermission::TableView->value,
        CmsPermission::TableCreate->value,
        CmsPermission::TableEdit->value,
        CmsPermission::TableDelete->value,
    ];
}

function tableManager(): User
{
    $user = User::factory()->create();
    $role = Role::firstOrCreate(['name' => 'Table Manager Test Role']);
    $role->givePermissionTo(tablePermissions());
    $user->assignRole($role);

    return $user;
}

/**
 * @return array<string, mixed>
 */
function validTablePayload(array $overrides = []): array
{
    return array_merge([
        'number' => '12',
        'status' => 'active',
    ], $overrides);
}

test('the tables table has the number and default columns', function () {
    expect(Schema::hasColumns('tables', [
        'id', 'number', 'status', 'is_archive', 'created_by', 'updated_by', 'deleted_by',
        'created_at', 'updated_at', 'deleted_at',
    ]))->toBeTrue();
});

test('table permissions are registered with the application permission list', function () {
    expect(PermissionEnum::all())->toContain(...tablePermissions());
});

test('guests are redirected away from the tables index', function () {
    $this->get(route('admin.cms.tables.index'))->assertRedirect();
});

test('users without permission cannot view tables', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('admin.cms.tables.index'))
        ->assertForbidden();
});

test('managers can list tables by number, excluding archived ones', function () {
    Table::factory()->create(['number' => '5']);
    Table::factory()->create(['number' => '2']);
    Table::factory()->create(['number' => '1', 'is_archive' => true]);

    $this->actingAs(tableManager())
        ->get(route('admin.cms.tables.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('CMS/Admin/tables/Index', false)
            ->has('tables.data', 2)
            ->where('tables.data.0.number', '2')
            ->where('filters.sort_by', 'number'));
});

test('the index can be searched by number and sorted descending', function () {
    Table::factory()->create(['number' => '7']);
    Table::factory()->create(['number' => '17']);
    Table::factory()->create(['number' => '3']);

    $this->actingAs(tableManager())
        ->get(route('admin.cms.tables.index', ['search' => '7', 'sort_by' => 'number', 'sort_direction' => 'desc']))
        ->assertInertia(fn ($page) => $page
            ->has('tables.data', 2)
            ->where('tables.data.0.number', '17'));
});

test('the index ignores unknown sort columns', function () {
    Table::factory()->count(2)->create();

    $this->actingAs(tableManager())
        ->get(route('admin.cms.tables.index', ['sort_by' => 'password', 'sort_direction' => 'sideways']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('tables.data', 2));
});

test('the create page renders', function () {
    $this->actingAs(tableManager())
        ->get(route('admin.cms.tables.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('CMS/Admin/tables/Create', false));
});

test('a table can be created', function () {
    $user = tableManager();

    $this->actingAs($user)
        ->post(route('admin.cms.tables.store'), validTablePayload())
        ->assertRedirect(route('admin.cms.tables.index'));

    $table = Table::firstOrFail();

    expect($table->number)->toBe('12')
        ->and($table->status)->toBe(TableStatus::Active)
        ->and($table->is_archive)->toBeFalse()
        ->and($table->created_by)->toBe($user->id);
});

test('creating a table validates its input', function (array $overrides, string $field) {
    $this->actingAs(tableManager())
        ->post(route('admin.cms.tables.store'), validTablePayload($overrides))
        ->assertSessionHasErrors($field);
})->with([
    'missing number' => [['number' => ''], 'number'],
    'number with spaces' => [['number' => '1 A'], 'number'],
    'number with symbols' => [['number' => '1/A'], 'number'],
    'number too long' => [['number' => str_repeat('1', 21)], 'number'],
    'unknown status' => [['status' => 'published'], 'status'],
]);

test('table numbers must be unique, but a deleted table number can be reused', function () {
    $existing = Table::factory()->create(['number' => '12']);

    $this->actingAs(tableManager())
        ->post(route('admin.cms.tables.store'), validTablePayload())
        ->assertSessionHasErrors('number');

    $existing->delete();

    $this->actingAs(tableManager())
        ->post(route('admin.cms.tables.store'), validTablePayload())
        ->assertSessionHasNoErrors();
});

test('users without create permission cannot store tables', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('admin.cms.tables.store'), validTablePayload())
        ->assertForbidden();

    expect(Table::count())->toBe(0);
});

test('the show and edit pages render the table', function (string $routeName, string $component) {
    $table = Table::factory()->create(['number' => '42']);

    $this->actingAs(tableManager())
        ->get(route($routeName, $table))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component($component, false)
            ->where('table.number', '42'));
})->with([
    'show' => ['admin.cms.tables.show', 'CMS/Admin/tables/Show'],
    'edit' => ['admin.cms.tables.edit', 'CMS/Admin/tables/Edit'],
]);

test('a table can be updated, keeping its own number', function () {
    $table = Table::factory()->create(['number' => '12']);

    $this->actingAs(tableManager())
        ->put(route('admin.cms.tables.update', $table), validTablePayload(['status' => 'inactive', 'is_archive' => true]))
        ->assertRedirect(route('admin.cms.tables.index'));

    $table->refresh();

    expect($table->number)->toBe('12')
        ->and($table->status)->toBe(TableStatus::Inactive)
        ->and($table->is_archive)->toBeTrue();
});

test('a table cannot be updated to the number of another table', function () {
    Table::factory()->create(['number' => '1']);
    $table = Table::factory()->create(['number' => '2']);

    $this->actingAs(tableManager())
        ->put(route('admin.cms.tables.update', $table), validTablePayload(['number' => '1']))
        ->assertSessionHasErrors('number');

    expect($table->refresh()->number)->toBe('2');
});

test('a table can be deleted (soft)', function () {
    $table = Table::factory()->create();

    $this->actingAs(tableManager())
        ->delete(route('admin.cms.tables.destroy', $table))
        ->assertRedirect(route('admin.cms.tables.index'));

    $this->assertSoftDeleted($table);
});

test('users without delete permission cannot delete tables', function () {
    $table = Table::factory()->create();

    $this->actingAs(User::factory()->create())
        ->delete(route('admin.cms.tables.destroy', $table))
        ->assertForbidden();

    $this->assertNotSoftDeleted($table);
});

test('the active status can be toggled', function () {
    $table = Table::factory()->active()->create();

    $this->actingAs(tableManager())
        ->post(route('admin.cms.tables.toggle-active', $table))
        ->assertRedirect();

    expect($table->refresh()->status)->toBe(TableStatus::Inactive);

    $this->actingAs(tableManager())
        ->post(route('admin.cms.tables.toggle-active', $table));

    expect($table->refresh()->status)->toBe(TableStatus::Active);
});

test('table numbers may carry letters and are stored upper-cased', function () {
    $this->actingAs(tableManager())
        ->post(route('admin.cms.tables.store'), validTablePayload(['number' => ' 1a ']))
        ->assertSessionHasNoErrors();

    expect(Table::sole()->number)->toBe('1A');
});

test('a lower-case number clashes with the same upper-case one', function () {
    Table::factory()->create(['number' => '1A']);

    $this->actingAs(tableManager())
        ->post(route('admin.cms.tables.store'), validTablePayload(['number' => '1a']))
        ->assertSessionHasErrors('number');
});

test('the index sorts numbers naturally, digits before lettered numbers', function () {
    foreach (['1A', '10', '2', '1', '2A'] as $number) {
        Table::factory()->create(['number' => $number]);
    }

    $this->actingAs(tableManager())
        ->get(route('admin.cms.tables.index'))
        ->assertInertia(fn ($page) => $page
            ->where('tables.data', fn ($tables) => collect($tables)->pluck('number')->all() === ['1', '2', '10', '1A', '2A']));
});
