<?php

use App\Models\User;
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

function createUserWithUserPermissions(): User
{
    $user = User::factory()->core()->create();

    $role = Role::firstOrCreate(['name' => 'User Manager Test Role']);
    $role->givePermissionTo(UserPermission::values());
    $user->assignRole($role);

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
        'user_type' => UserType::Core->value,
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
        'user_type' => UserType::Core->value,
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
        'user_type' => UserType::Core->value,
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
        'user_type' => UserType::Core->value,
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

    $target = User::factory()->create(['type' => UserType::Core]);
    $profile = UserProfile::factory()->core()->create([
        'user_id' => $target->id,
        'photo' => 'uploads/user_profiles/existing.jpg',
    ]);

    $response = $this->put(route('users.update', $profile), [
        'user_type' => UserType::Core->value,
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

    $target = User::factory()->create(['type' => UserType::Core]);
    $profile = UserProfile::factory()->core()->create([
        'user_id' => $target->id,
        'photo' => $oldPath,
    ]);

    $response = $this->put(route('users.update', $profile), [
        'user_type' => UserType::Core->value,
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

    $target = User::factory()->create(['type' => UserType::Core]);
    $profile = UserProfile::factory()->core()->create(['user_id' => $target->id]);

    $response = $this->put(route('users.update', $profile), [
        'user_type' => UserType::Core->value,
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

    $target = User::factory()->create(['type' => UserType::Core, 'phone' => '090-1234-5678']);
    $profile = UserProfile::factory()->core()->create([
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
        'user_type' => UserType::Core->value,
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

    $target = User::factory()->create(['type' => UserType::Core]);
    $profile = UserProfile::factory()->core()->create(['user_id' => $target->id]);

    $this->put(route('users.update', $profile), [
        'name' => $target->name,
        'email' => $target->email,
        'user_type' => UserType::Core->value,
        'password' => 'NewSecret#2026',
        'password_confirmation' => 'NewSecret#2026',
    ])->assertSessionHasNoErrors();

    expect(Hash::check('NewSecret#2026', $target->refresh()->password))->toBeTrue();
});

test('index, show, and edit pages render without error', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Core]);
    $profile = UserProfile::factory()->core()->create(['user_id' => $target->id]);

    $this->get(route('users.index'))->assertOk();
    $this->get(route('users.show', $profile))->assertOk();
    $this->get(route('users.edit', $profile))->assertOk();
    $this->get(route('users.create'))->assertOk();
});

test('destroying a user removes it and redirects to the index route', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Core]);
    UserProfile::factory()->core()->create(['user_id' => $target->id]);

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

    $target = User::factory()->create(['type' => UserType::Core]);
    $target->profile->update(['status' => UserStatus::Inactive]);

    $response = $this->post(route('users.activate', $target));

    $response->assertRedirect();
    $this->assertDatabaseHas('user_profiles', ['id' => $target->profile->id, 'status' => UserStatus::Active->value]);
});

test('deactivating a user sets their profile status to inactive', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Core]);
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

    $target = User::factory()->create(['type' => UserType::Core]);
    $target->profile->update(['status' => UserStatus::Active]);

    $response = $this->post(route('users.deactivate', $target));

    $response->assertSessionHasErrors('remarks');
    $this->assertDatabaseHas('user_profiles', ['id' => $target->profile->id, 'status' => UserStatus::Active->value]);
});

test('suspending a user sets their profile status to suspended', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->create(['type' => UserType::Core]);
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

    $target = User::factory()->create(['type' => UserType::Core]);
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

    $target = User::factory()->create(['type' => UserType::Core]);
    $target->profile->update(['status' => UserStatus::Active]);

    $response = $this->post(route('users.suspend', $target));

    $response->assertSessionHasErrors('remarks');
    $this->assertDatabaseHas('user_profiles', ['id' => $target->profile->id, 'status' => UserStatus::Active->value]);
});

test('users without permission cannot change another user status', function () {
    $this->actingAs(User::factory()->create());

    $target = User::factory()->create(['type' => UserType::Core]);

    $this->post(route('users.activate', $target))->assertForbidden();
    $this->post(route('users.deactivate', $target))->assertForbidden();
    $this->post(route('users.suspend', $target))->assertForbidden();
});

test('activating, deactivating and suspending a user from the user details page updates their status', function () {
    $actor = User::factory()->core()->create();
    $actor->givePermissionTo([UserPermission::UserActivate->value, UserPermission::UserDeactivate->value, UserPermission::UserSuspend->value]);
    $this->actingAs($actor);
    $target = User::factory()->customer()->create();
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
    $actor = User::factory()->core()->create();
    $actor->givePermissionTo([UserPermission::UserDeactivate->value, UserPermission::UserSuspend->value]);
    $this->actingAs($actor);
    $target = User::factory()->customer()->create();

    $this->post(route('users.deactivate', $target))->assertSessionHasErrors('remarks');
    $this->post(route('users.suspend', $target))->assertSessionHasErrors('remarks');
});

test('users without the matching permission cannot activate, deactivate or suspend a user', function () {
    $this->actingAs(User::factory()->core()->create());
    $target = User::factory()->customer()->create();

    $this->post(route('users.activate', $target))->assertForbidden();
    $this->post(route('users.deactivate', $target), ['remarks' => 'x'])->assertForbidden();
    $this->post(route('users.suspend', $target), ['remarks' => 'x'])->assertForbidden();
});

test('user pages no longer send company or vendor data', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->customer()->create();

    $this->get(route('users.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->missing('companies')->missing('vendors')->missing('locations'));

    $this->get(route('users.edit', $target->profile))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->missing('companies')
            ->missing('vendors')
            ->where('user.user_type', UserType::Customer->value)
            ->missing('user.company_name')
            ->missing('user.vendor_name')
            ->missing('user.profile_type')
        );

    $this->get(route('users.show', $target->profile))->assertOk();
    $this->get(route('users.index', ['type' => UserType::Customer->value]))->assertOk();
});

test('storing and updating a customer user only writes the user and profile', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $this->post(route('users.store'), [
        'user_type' => UserType::Customer->value,
        'name' => 'Shop Customer',
        'email' => 'shop.customer@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertRedirect(route('users.index'));

    $profile = User::where('email', 'shop.customer@example.com')->sole()->profile;

    $this->put(route('users.update', $profile), [
        'user_type' => UserType::Customer->value,
        'name' => 'Shop Customer Renamed',
        'email' => 'shop.customer@example.com',
    ])->assertRedirect(route('users.index'));

    expect($profile->user->fresh()->name)->toBe('Shop Customer Renamed');
});

test('updating a user from the admin ignores company, vendor and customer ids, which profiles no longer have', function () {
    $actor = createUserWithUserPermissions();
    $this->actingAs($actor);

    $target = User::factory()->company()->create();

    $this->put(route('users.update', $target->profile), [
        'user_type' => UserType::Company->value,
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

    $customer = User::factory()->create(['type' => UserType::Customer, 'name' => 'Customer User']);
    $core = User::factory()->create(['type' => UserType::Core, 'name' => 'Core User']);

    $this->get(route('users.index', ['type' => UserType::Customer->value]))
        ->assertOk()
        ->assertInertia(function ($page) use ($customer, $core) {
            $props = $page->toArray()['props'];

            expect(collect($props['users']['data'])->pluck('name'))->toContain($customer->name, $core->name)
                ->and($props['filters'])->not->toHaveKey('type');
        });
});
