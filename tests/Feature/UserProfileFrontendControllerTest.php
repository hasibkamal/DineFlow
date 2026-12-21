<?php

use App\Models\User;

beforeEach(function () {
    $this->withoutVite();
});

test('the profile page renders without a page-specific profile prop', function () {
    $user = User::factory()->admin()->create();
    $user->profile->update(['dob' => '1990-05-15', 'address' => '123 Main St']);
    $this->actingAs($user);

    $response = $this->get(route('profile'));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $props = $page->toArray()['props'];
        expect($props)->not->toHaveKey('profile');

        $sharedUser = $props['auth']['user'];
        expect($sharedUser['name'])->not->toBeEmpty();
        expect($sharedUser['profile']['dob'])->toBe('1990-05-15');
        expect($sharedUser['profile']['address'])->toBe('123 Main St');
    });
});

test('the edit-profile page renders without a page-specific profile prop', function () {
    $user = User::factory()->admin()->create();
    $user->profile->update(['dob' => '1990-05-15', 'address' => '123 Main St']);
    $this->actingAs($user);

    $response = $this->get(route('edit-profile'));

    $response->assertOk();
    $response->assertInertia(function ($page) {
        $props = $page->toArray()['props'];
        expect($props)->not->toHaveKey('profile');

        $sharedUser = $props['auth']['user'];
        expect($sharedUser['profile']['dob'])->toBe('1990-05-15');
        expect($sharedUser['profile']['address'])->toBe('123 Main St');
    });
});

test('updating the profile saves the name, date of birth and address', function () {
    $user = User::factory()->admin()->create();
    $this->actingAs($user);

    $this->put('/edit-profile', [
        'name' => 'Jane Doe',
        'dob' => '1990-05-15',
        'address' => '123 Main St',
    ])->assertRedirect(route('profile'));

    $user->refresh();

    expect($user->name)->toBe('Jane Doe')
        ->and($user->profile->dob?->format('Y-m-d') ?? $user->profile->dob)->toBe('1990-05-15')
        ->and($user->profile->address)->toBe('123 Main St');
});
