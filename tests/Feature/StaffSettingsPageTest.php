<?php

use App\Models\User;
use App\Modules\Dashboard\Enums\DashboardPermission;
use App\Modules\User\Enums\UserStatus;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->withoutVite();
});

function settingsStaff(): User
{
    $user = User::factory()->core()->create();
    $user->profile->update(['status' => UserStatus::Active]);

    return $user;
}

test('staff can open their settings', function () {
    $staff = settingsStaff();

    $this->actingAs($staff)
        ->get(route('cms.settings.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('CMS/Frontend/settings/Index', false)
            ->where('staff.name', $staff->name)
            ->where('canAccessAdmin', false));
});

test('the administration link shows for staff who can open the dashboard', function () {
    Permission::firstOrCreate(['name' => DashboardPermission::CoreView->value]);
    $staff = settingsStaff();
    $staff->givePermissionTo(DashboardPermission::CoreView->value);

    $this->actingAs($staff)
        ->get(route('cms.settings.index'))
        ->assertInertia(fn (AssertableInertia $page) => $page->where('canAccessAdmin', true));
});

test('guests are sent to the login page', function () {
    $this->get(route('cms.settings.index'))->assertRedirect(route('login'));
});

test('customers cannot open the staff settings', function () {
    $customer = User::factory()->customer()->create();
    $customer->profile->update(['status' => UserStatus::Active]);

    $this->actingAs($customer)->get(route('cms.settings.index'))->assertForbidden();
});
