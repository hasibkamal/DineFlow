<?php

use App\Models\User;
use App\Modules\Auth\Enums\RolesEnum;
use App\Modules\Auth\Services\RoleService;
use App\Modules\User\Enums\UserPermission;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Enums\UserType;
use App\Modules\User\Models\UserProfile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(UserPermission::values())->each(fn ($name) => Permission::firstOrCreate(['name' => $name]));
});

/**
 * An admin with every user permission who is also a Manager, so may give users the Manager and Staff roles.
 */
function createUserWithUserPermissions(): User
{
    foreach (RolesEnum::cases() as $roleCase) {
        Role::firstOrCreate(['name' => $roleCase->value, 'type' => $roleCase->type()->value]);
    }

    $user = User::factory()->admin()->create();

    $role = Role::firstOrCreate(['name' => 'User Manager Test Role', 'type' => UserType::Admin->value]);
    $role->givePermissionTo(UserPermission::values());
    $user->assignRole($role, RolesEnum::Manager->value);

    return $user;
}

test('guests are redirected to login when accessing admin users index', function () {
    $response = $this->get(route('users.index'));
    $response->assertRedirect(route('login'));
});

test('users without permission cannot access user profiles', function () {
    $this->actingAs(User::factory()->create());
    $this->get(route('users.index'))->assertForbidden();
});

test('storing a user profile creates the user and profile', function () {
    $user = createUserWithUserPermissions();
    $this->actingAs($user);

    $response = $this->post(route('users.store'), [
        'user_type' => UserType::Admin->value,
        'name' => 'New Staffer',
        'email' => 'new.staffer@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ]);

    $created = User::where('email', 'new.staffer@example.com')->first();

    expect($created)->not->toBeNull();
    $response->assertRedirect(route('users.index'));

    $this->assertDatabaseHas('users', [
        'id' => $created->id,
        'name' => 'New Staffer',
        'email' => 'new.staffer@example.com',
    ]);
});

test('storing a user profile saves the new user as active', function () {
    $this->actingAs(createUserWithUserPermissions());

    $this->post(route('users.store'), [
        'user_type' => UserType::Admin->value,
        'name' => 'Active Staffer',
        'email' => 'active.staffer@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertRedirect(route('users.index'));

    $created = User::where('email', 'active.staffer@example.com')->firstOrFail();
    expect($created->profile->status)->toBe(UserStatus::Active);
});

test('storing a user profile marks the new user email as verified', function () {
    $this->actingAs(createUserWithUserPermissions());

    $this->post(route('users.store'), [
        'user_type' => UserType::Admin->value,
        'name' => 'Verified Staffer',
        'email' => 'verified.staffer@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertRedirect(route('users.index'));

    expect(User::where('email', 'verified.staffer@example.com')->firstOrFail()->hasVerifiedEmail())->toBeTrue();
});

test('storing a user profile uploads and persists a photo', function () {
    Storage::fake('public');

    $user = createUserWithUserPermissions();
    $this->actingAs($user);

    $response = $this->post(route('users.store'), [
        'user_type' => UserType::Admin->value,
        'name' => 'Photo Staffer',
        'email' => 'photo.staffer@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'photo' => UploadedFile::fake()->image('avatar.jpg'),
    ]);

    $response->assertRedirect(route('users.index'));

    $created = User::where('email', 'photo.staffer@example.com')->first();
    $profile = $created->profile;

    expect($profile->photo)->not->toBeNull();
    Storage::disk('public')->assertExists($profile->photo);
});

test('updating a user profile without a new photo keeps the existing one', function () {
    Storage::fake('public');

    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $profile = UserProfile::factory()->create([
        'user_id' => $target->id,
        'photo' => 'uploads/user_profiles/existing.jpg',
    ]);

    $response = $this->put(route('users.update', $profile), [
        'user_type' => UserType::Admin->value,
        'name' => 'Updated Name',
        'email' => $target->email,
    ]);

    $response->assertRedirect(route('users.index'));
    $this->assertDatabaseHas('user_profiles', [
        'id' => $profile->id,
        'photo' => 'uploads/user_profiles/existing.jpg',
    ]);
});

test('updating a user profile with a new photo replaces and deletes the old file', function () {
    Storage::fake('public');
    $oldPath = UploadedFile::fake()->image('old.jpg')->store('uploads/user_profiles', 'public');

    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $profile = UserProfile::factory()->create([
        'user_id' => $target->id,
        'photo' => $oldPath,
    ]);

    $response = $this->put(route('users.update', $profile), [
        'user_type' => UserType::Admin->value,
        'name' => $target->name,
        'email' => $target->email,
        'photo' => UploadedFile::fake()->image('new.jpg'),
    ]);

    $response->assertRedirect(route('users.index'));

    $profile->refresh();
    expect($profile->photo)->not->toBe($oldPath);
    Storage::disk('public')->assertMissing($oldPath);
    Storage::disk('public')->assertExists($profile->photo);
});

test('updating a user profile changes its fields', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $profile = UserProfile::factory()->create(['user_id' => $target->id]);

    $response = $this->put(route('users.update', $profile), [
        'user_type' => UserType::Admin->value,
        'name' => 'Updated Name',
        'email' => $target->email,
        'designation' => 'Senior Manager',
    ]);

    $response->assertRedirect(route('users.index'));

    $this->assertDatabaseHas('users', [
        'id' => $target->id,
        'name' => 'Updated Name',
    ]);

    $this->assertDatabaseHas('user_profiles', [
        'id' => $profile->id,
        'designation' => 'Senior Manager',
    ]);
});

test('saving the admin user form keeps the profile details it does not show', function () {
    $this->actingAs(createUserWithUserPermissions());

    $target = User::factory()->create(['type' => UserType::Admin, 'phone' => '090-1234-5678']);
    $profile = UserProfile::factory()->create([
        'user_id' => $target->id,
        'status' => UserStatus::Suspended,
        'designation' => 'Head chef',
        'address' => '1-2-3 Shibuya',
        'city' => 'Tokyo',
        'dob' => '1990-04-01',
    ]);
    $passwordHash = $target->password;

    $this->put(route('users.update', $profile), [
        'name' => 'Renamed',
        'email' => 'renamed@example.com',
        'user_type' => UserType::Admin->value,
    ])->assertSessionHasNoErrors()->assertRedirect(route('users.index'));

    expect($target->refresh())
        ->name->toBe('Renamed')
        ->email->toBe('renamed@example.com')
        ->phone->toBe('090-1234-5678')
        ->password->toBe($passwordHash);

    expect($profile->refresh())
        ->status->toBe(UserStatus::Suspended)
        ->designation->toBe('Head chef')
        ->address->toBe('1-2-3 Shibuya')
        ->city->toBe('Tokyo')
        ->and($profile->dob->toDateString())->toBe('1990-04-01');
});

test('the admin user form sets a new password only when one is given', function () {
    $this->actingAs(createUserWithUserPermissions());

    $target = User::factory()->create(['type' => UserType::Admin]);
    $profile = UserProfile::factory()->create(['user_id' => $target->id]);

    $this->put(route('users.update', $profile), [
        'name' => $target->name,
        'email' => $target->email,
        'user_type' => UserType::Admin->value,
        'password' => 'NewSecret#2026',
        'password_confirmation' => 'NewSecret#2026',
    ])->assertSessionHasNoErrors();

    expect(Hash::check('NewSecret#2026', $target->refresh()->password))->toBeTrue();
});

test('index, show, and edit pages render without error', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $profile = UserProfile::factory()->create(['user_id' => $target->id]);

    $this->get(route('users.index'))->assertOk();
    $this->get(route('users.show', $profile))->assertOk();
    $this->get(route('users.edit', $profile))->assertOk();
    $this->get(route('users.create'))->assertOk();
});

test('destroying a user removes it and redirects to the index route', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    UserProfile::factory()->create(['user_id' => $target->id]);

    $response = $this->delete(route('users.destroy', $target));

    $response->assertRedirect(route('users.index'));
    $this->assertDatabaseMissing('users', ['id' => $target->id]);
});

test('a user cannot delete themselves', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $this->delete(route('users.destroy', $actor))->assertForbidden();
});

test('activating a user sets their profile status to active', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $target->profile->update(['status' => UserStatus::Inactive]);

    $response = $this->post(route('users.activate', $target));

    $response->assertRedirect();
    $this->assertDatabaseHas('user_profiles', ['id' => $target->profile->id, 'status' => UserStatus::Active->value]);
});

test('deactivating a user sets their profile status to inactive', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $target->profile->update(['status' => UserStatus::Active]);

    $response = $this->post(route('users.deactivate', $target), ['remarks' => 'No longer needs access']);

    $response->assertRedirect();
    $this->assertDatabaseHas('user_profiles', [
        'id' => $target->profile->id,
        'status' => UserStatus::Inactive->value,
        'remarks' => 'No longer needs access',
    ]);
});

test('deactivating a user without remarks fails validation', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $target->profile->update(['status' => UserStatus::Active]);

    $response = $this->post(route('users.deactivate', $target));

    $response->assertSessionHasErrors('remarks');
    $this->assertDatabaseHas('user_profiles', ['id' => $target->profile->id, 'status' => UserStatus::Active->value]);
});

test('suspending a user sets their profile status to suspended', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $target->profile->update(['status' => UserStatus::Active]);

    $response = $this->post(route('users.suspend', $target), ['remarks' => 'Policy violation']);

    $response->assertRedirect();
    $this->assertDatabaseHas('user_profiles', [
        'id' => $target->profile->id,
        'status' => UserStatus::Suspended->value,
        'remarks' => 'Policy violation',
    ]);
});

test('suspending a user no longer sends a suspension email', function () {
    Mail::fake();

    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $target->profile->update(['status' => UserStatus::Active]);

    $this->post(route('users.suspend', $target), ['remarks' => 'Policy violation'])
        ->assertRedirect()
        ->assertSessionHas('success', 'User suspended successfully');

    expect($target->profile->fresh()->status)->toBe(UserStatus::Suspended);
    Mail::assertNothingSent();
    Mail::assertNothingQueued();
});

test('suspending a user without remarks fails validation', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Admin]);
    $target->profile->update(['status' => UserStatus::Active]);

    $response = $this->post(route('users.suspend', $target));

    $response->assertSessionHasErrors('remarks');
    $this->assertDatabaseHas('user_profiles', ['id' => $target->profile->id, 'status' => UserStatus::Active->value]);
});

test('users without permission cannot change another user status', function () {
    $this->actingAs(User::factory()->create());

    $target = User::factory()->create(['type' => UserType::Admin]);

    $this->post(route('users.activate', $target))->assertForbidden();
    $this->post(route('users.deactivate', $target))->assertForbidden();
    $this->post(route('users.suspend', $target))->assertForbidden();
});

test('activating, deactivating and suspending a user from the user details page updates their status', function () {
    $actor = User::factory()->admin()->create();
    $actor->givePermissionTo([UserPermission::UserActivate->value, UserPermission::UserDeactivate->value, UserPermission::UserSuspend->value]);
    $this->actingAs($actor);
    $target = User::factory()->staff()->create();
    $target->profile->update(['status' => UserStatus::Pending]);

    $this->post(route('users.activate', $target))->assertRedirect();
    expect($target->profile->refresh()->status)->toBe(UserStatus::Active);

    $this->post(route('users.deactivate', $target), ['remarks' => 'No longer active'])->assertRedirect();
    expect($target->profile->refresh())
        ->status->toBe(UserStatus::Inactive)
        ->remarks->toBe('No longer active');

    $this->post(route('users.suspend', $target), ['remarks' => 'Policy violation'])->assertRedirect();
    expect($target->profile->refresh())
        ->status->toBe(UserStatus::Suspended)
        ->remarks->toBe('Policy violation');
});

test('deactivating or suspending a user requires remarks', function () {
    $actor = User::factory()->admin()->create();
    $actor->givePermissionTo([UserPermission::UserDeactivate->value, UserPermission::UserSuspend->value]);
    $this->actingAs($actor);
    $target = User::factory()->staff()->create();

    $this->post(route('users.deactivate', $target))->assertSessionHasErrors('remarks');
    $this->post(route('users.suspend', $target))->assertSessionHasErrors('remarks');
});

test('users without the matching permission cannot activate, deactivate or suspend a user', function () {
    $this->actingAs(User::factory()->admin()->create());
    $target = User::factory()->staff()->create();

    $this->post(route('users.activate', $target))->assertForbidden();
    $this->post(route('users.deactivate', $target), ['remarks' => 'x'])->assertForbidden();
    $this->post(route('users.suspend', $target), ['remarks' => 'x'])->assertForbidden();
});

test('user pages no longer send company or vendor data', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->staff()->create();

    $this->get(route('users.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->missing('companies')->missing('vendors')->missing('locations'));

    $this->get(route('users.edit', $target->profile))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->missing('companies')
            ->missing('vendors')
            ->where('user.user_type', UserType::Staff->value)
            ->missing('user.company_name')
            ->missing('user.vendor_name')
            ->missing('user.profile_type')
        );

    $this->get(route('users.show', $target->profile))->assertOk();
    $this->get(route('users.index', ['type' => UserType::Staff->value]))->assertOk();
});

test('storing and updating a staff user only writes the user and profile', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $this->post(route('users.store'), [
        'user_type' => UserType::Staff->value,
        'name' => 'Floor Staff',
        'email' => 'floor.staff@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertRedirect(route('users.index'));

    $profile = User::where('email', 'floor.staff@example.com')->sole()->profile;

    $this->put(route('users.update', $profile), [
        'user_type' => UserType::Staff->value,
        'name' => 'Floor Staff Renamed',
        'email' => 'floor.staff@example.com',
    ])->assertRedirect(route('users.index'));

    expect($profile->user->fresh()->name)->toBe('Floor Staff Renamed');
});

test('updating a user from the admin ignores company, vendor and customer ids, which profiles no longer have', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->staff()->create();

    $this->put(route('users.update', $target->profile), [
        'user_type' => UserType::Staff->value,
        'name' => 'Company Staff',
        'email' => $target->email,
        'company_id' => 7,
        'vendor_id' => 9,
        'customer_id' => 3,
    ])->assertRedirect(route('users.index'));

    expect($target->fresh()->name)->toBe('Company Staff')
        ->and(Schema::hasColumns('user_profiles', ['customer_id']))->toBeFalse()
        ->and(Schema::hasColumns('user_profiles', ['company_id']))->toBeFalse()
        ->and(Schema::hasColumns('user_profiles', ['vendor_id']))->toBeFalse();
});

test('the users index is a plain list that ignores a user type filter', function () {
    $this->actingAs(createUserWithUserPermissions());

    $staff = User::factory()->create(['type' => UserType::Staff, 'name' => 'Staff User']);
    $admin = User::factory()->create(['type' => UserType::Admin, 'name' => 'Admin User']);

    $this->get(route('users.index', ['type' => UserType::Staff->value]))
        ->assertOk()
        ->assertInertia(function ($page) use ($staff, $admin) {
            $props = $page->toArray()['props'];

            expect(collect($props['users']['data'])->pluck('name'))->toContain($staff->name, $admin->name)
                ->and($props['filters'])->not->toHaveKey('type');
        });
});

test('adding an admin user gives them the Manager role, and making them staff gives them the Staff role', function () {
    $this->actingAs(createUserWithUserPermissions());

    $this->post(route('users.store'), [
        'user_type' => UserType::Admin->value,
        'name' => 'Rina',
        'email' => 'rina@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertSessionHasNoErrors();

    $rina = User::where('email', 'rina@example.com')->sole();
    expect($rina->type)->toBe(UserType::Admin)
        ->and($rina->getRoleNames()->all())->toBe([RolesEnum::Manager->value]);

    $this->put(route('users.update', $rina->profile), [
        'user_type' => UserType::Staff->value,
        'name' => 'Rina',
        'email' => 'rina@example.com',
    ])->assertSessionHasNoErrors();

    $rina->refresh();
    expect($rina->type)->toBe(UserType::Staff)
        ->and($rina->getRoleNames()->all())->toBe([RolesEnum::Staff->value]);
});

test('adding a staff user gives them the Staff role', function () {
    $this->actingAs(createUserWithUserPermissions());

    $this->post(route('users.store'), [
        'user_type' => UserType::Staff->value,
        'name' => 'Ken',
        'email' => 'ken@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertSessionHasNoErrors();

    $ken = User::where('email', 'ken@example.com')->sole();
    expect($ken->type)->toBe(UserType::Staff)
        ->and($ken->getRoleNames()->all())->toBe([RolesEnum::Staff->value]);
});

test('Super Admin and Developer users stay admins with their own roles', function () {
    $this->actingAs(createUserWithUserPermissions());
    $developer = User::factory()->admin()->create(['email' => 'dev@example.com']);
    $developer->assignRole(RolesEnum::Developer->value);

    $this->put(route('users.update', $developer->profile), [
        'user_type' => UserType::Staff->value,
        'name' => $developer->name,
        'email' => 'dev@example.com',
    ])->assertSessionHasNoErrors();

    $developer->refresh();
    expect($developer->type)->toBe(UserType::Admin)
        ->and($developer->getRoleNames()->all())->toBe([RolesEnum::Developer->value]);
});

test('an admin keeps the admin roles they already have when their type does not change', function () {
    $this->actingAs(createUserWithUserPermissions());
    $chef = User::factory()->admin()->create(['email' => 'chef@example.com']);
    $chef->assignRole(Role::firstOrCreate(['name' => 'Head Chef', 'type' => UserType::Admin->value]));

    $this->put(route('users.update', $chef->profile), [
        'user_type' => UserType::Admin->value,
        'name' => 'Head Chef Renamed',
        'email' => 'chef@example.com',
    ])->assertSessionHasNoErrors();

    expect($chef->refresh()->getRoleNames()->all())->toBe(['Head Chef']);
});

test('only someone who may hand out roles can change a user\'s type', function () {
    $actor = createUserWithUserPermissions();
    $actor->removeRole(RolesEnum::Manager->value);
    $this->actingAs($actor);

    $staff = User::factory()->staff()->create(['email' => 'staff@example.com']);
    $staff->assignRole(RolesEnum::Staff->value);

    $this->put(route('users.update', $staff->profile), [
        'user_type' => UserType::Admin->value,
        'name' => $staff->name,
        'email' => 'staff@example.com',
    ])->assertSessionHasErrors('user_type');

    expect($staff->refresh()->type)->toBe(UserType::Staff)
        ->and($staff->getRoleNames()->all())->toBe([RolesEnum::Staff->value]);

    $this->put(route('users.update', $staff->profile), [
        'user_type' => UserType::Staff->value,
        'name' => 'Renamed',
        'email' => 'staff@example.com',
    ])->assertSessionHasNoErrors();

    expect($staff->refresh()->name)->toBe('Renamed');
});

test('a manager cannot make anyone a Super Admin or Developer', function () {
    $manager = createUserWithUserPermissions();

    expect(app(RoleService::class)->assignableRoles($manager)->pluck('name')->all())
        ->not->toContain(RolesEnum::SuperAdmin->value, RolesEnum::Developer->value)
        ->toContain(RolesEnum::Manager->value, RolesEnum::Staff->value);
});

test('the user type must be admin or staff', function () {
    $this->actingAs(createUserWithUserPermissions());

    $this->post(route('users.store'), [
        'user_type' => 'customer',
        'name' => 'Ken',
        'email' => 'ken@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertSessionHasErrors('user_type');
});

test('a user cannot deactivate themselves', function () {
    $manager = createUserWithUserPermissions();
    $manager->profile->update(['status' => UserStatus::Active]);

    $this->actingAs($manager)
        ->post(route('users.deactivate', $manager), ['remarks' => 'Oops'])
        ->assertForbidden();

    expect($manager->profile->refresh()->status)->toBe(UserStatus::Active);
});
