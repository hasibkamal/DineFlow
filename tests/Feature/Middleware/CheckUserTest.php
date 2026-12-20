<?php

use App\Models\User;
use App\Modules\User\Enums\UserStatus;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->user = User::factory()->create();
});

test('active user can access protected routes', function () {
    $this->user->profile()->updateOrCreate(
        ['user_id' => $this->user->id],
        ['status' => UserStatus::Active]
    );

    $response = $this->actingAs($this->user)->get('/profile');

    $response->assertStatus(200);
});

test('inactive user is redirected to the inactive notice', function () {
    $this->user->profile()->updateOrCreate(
        ['user_id' => $this->user->id],
        ['status' => UserStatus::Inactive]
    );

    $response = $this->actingAs($this->user)->get('/profile');

    $response->assertRedirect(route('inactive'));
});

test('suspended user is redirected to the suspended notice', function () {
    $this->user->profile()->updateOrCreate(
        ['user_id' => $this->user->id],
        ['status' => UserStatus::Suspended]
    );

    $response = $this->actingAs($this->user)->get('/profile');

    $response->assertRedirect(route('suspended'));
});

test('pending user is redirected to the pending notice', function () {
    $this->user->profile()->updateOrCreate(
        ['user_id' => $this->user->id],
        ['status' => UserStatus::Pending]
    );

    $response = $this->actingAs($this->user)->get('/profile');

    $response->assertRedirect(route('pending'));
});

test('user without profile is redirected to the not-found notice', function () {
    $this->user->profile()->delete();
    $this->user->unsetRelation('profile');

    $response = $this->actingAs($this->user)->get('/profile');

    $response->assertRedirect(route('not-found'));
});

test('unauthenticated user is redirected to login', function () {
    $response = $this->get('/profile');

    $response->assertRedirect('/login');
});

test('inactive user receives json error on json requests', function () {
    $this->user->profile()->updateOrCreate(
        ['user_id' => $this->user->id],
        ['status' => UserStatus::Inactive]
    );

    $response = $this->actingAs($this->user)->getJson('/profile');

    $response->assertStatus(403);
    $response->assertJson(fn ($json) => $json->where('message', fn (string $message) => str_contains($message, 'inactive')));
});

test('active user can access routes on json requests', function () {
    $this->user->profile()->updateOrCreate(
        ['user_id' => $this->user->id],
        ['status' => UserStatus::Active]
    );

    $response = $this->actingAs($this->user)->getJson('/profile');

    $response->assertStatus(200);
});

test('status check redirects to the matching notice route for each status', function () {
    $statuses = [
        [UserStatus::Suspended, 'suspended'],
        [UserStatus::Pending, 'pending'],
        [UserStatus::Inactive, 'inactive'],
    ];

    foreach ($statuses as [$status, $routeName]) {
        $this->user->profile()->updateOrCreate(
            ['user_id' => $this->user->id],
            ['status' => $status]
        );
        $this->user->unsetRelation('profile');

        $response = $this->actingAs($this->user)->get('/profile');

        $response->assertRedirect(route($routeName));
    }
});
