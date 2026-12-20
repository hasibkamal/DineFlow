<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia;

test('guests are redirected to the login page from the users index', function () {
    $response = $this->get(route('users.index'));
    $response->assertRedirect(route('login'));
});

test('users index lists every user, including ones without a profile', function () {
    $admin = User::factory()->create();
    $this->actingAs($admin);

    $withProfile = User::factory()->create(['type' => 'customer', 'name' => 'Has Profile']);
    $withProfile->profile->update([
        'customer_id' => 1,
        'alternative_email' => 'alt@example.com',
    ]);

    $withoutProfile = User::factory()->create(['type' => 'core', 'name' => 'No Profile']);

    $response = $this->get(route('users.index'));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) use ($admin, $withProfile, $withoutProfile) {
        $names = collect($page->toArray()['props']['users']['data'])->pluck('name');

        expect($names)->toContain($withProfile->name, $withoutProfile->name, $admin->name);
    });
});

test('users index search matches a profile field that only exists on user_profiles', function () {
    $admin = User::factory()->create();
    $this->actingAs($admin);

    $target = User::factory()->create(['name' => 'Searchable Target']);
    $target->profile->update([
        'customer_id' => 1,
        'alternative_email' => 'unique-alt-email@example.com',
    ]);

    $response = $this->get(route('users.index', ['search' => 'unique-alt-email@example.com']));

    $response->assertOk();
    $response->assertInertia(function (AssertableInertia $page) use ($target) {
        $rows = collect($page->toArray()['props']['users']['data']);

        expect($rows)->toHaveCount(1);
        expect($rows->first()['name'])->toBe($target->name);
        expect($rows->first()['id'])->not->toBeNull();
    });
});
