<?php

use App\Models\User;
use App\Modules\CMS\Database\Seeders\ConfigurationSeeder;
use App\Modules\CMS\Models\Configuration;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();

    collect(['cms.configuration.view', 'cms.configuration.edit'])
        ->each(fn ($name) => Permission::firstOrCreate(['name' => $name]));
});

function createUserWithConfigurationPermissions(): User
{
    $user = User::factory()->create();

    $role = Role::firstOrCreate(['name' => 'Configuration Manager Test Role']);
    $role->givePermissionTo(['cms.configuration.view', 'cms.configuration.edit']);
    $user->assignRole($role);

    return $user;
}

test('guests are redirected to login', function () {
    $this->get(route('admin.cms.configuration.edit'))->assertRedirect(route('login'));
});

test('users without permission cannot access configuration', function () {
    $this->actingAs(User::factory()->create());
    $this->get(route('admin.cms.configuration.edit'))->assertForbidden();
});

test('authorised users can view the configuration edit page', function () {
    $this->actingAs(createUserWithConfigurationPermissions());
    $this->get(route('admin.cms.configuration.edit'))->assertOk();
});

test('authorised users can update configuration with the fields sent by the form', function () {
    Storage::fake('public');
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), [
        'name' => 'Website',
        'description' => 'B2B marketplace',
        'logo' => UploadedFile::fake()->image('logo.png'),
        'favicon' => UploadedFile::fake()->image('favicon.png'),
        'website' => 'https://website.com',
        'email' => 'info@website.com',
        'phone' => '+1 800 000 0000',
        'address' => '123 Main St',
        'copyright' => '© 2026 Website',
        'facebook' => 'https://facebook.com/website',
        'youtube' => 'https://youtube.com/@website',
        'twitter' => 'https://twitter.com/website',
        'instagram' => 'https://instagram.com/website',
        'linkedin' => 'https://linkedin.com/company/website',
        'pinterest' => 'https://pinterest.com/website',
        'google_plus' => 'https://plus.google.com/website',
        'status' => 'active',
        'is_archive' => false,
    ])->assertRedirect(route('admin.cms.configuration.edit'));

    $this->assertDatabaseHas('configurations', [
        'name' => 'Website',
        'email' => 'info@website.com',
    ]);

    $configuration = Configuration::query()->first();
    expect($configuration->logo)->not->toBeNull();
    expect($configuration->favicon)->not->toBeNull();
});

test('updating configuration clears the configuration cache', function () {
    Cache::put('configuration', ['stale' => true], 3600);
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), [
        'name' => 'Website',
        'email' => 'info@website.com',
        'status' => 'active',
        'is_archive' => false,
    ]);

    expect(Cache::has('configuration'))->toBeFalse();
});

test('update fails validation when email is invalid', function () {
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), [
        'email' => 'not-an-email',
    ])->assertSessionHasErrors('email');
});

test('the seeded configuration and app defaults use the Website placeholder brand', function () {
    $this->seed(ConfigurationSeeder::class);

    $configuration = Configuration::query()->firstOrFail();

    expect($configuration->name)->toBe('Website')
        ->and($configuration->website)->toBe('https://website.com')
        ->and($configuration->email)->toBe('info@website.com')
        ->and($configuration->copyright)->toBe('© '.date('Y').' Website. All rights reserved.')
        ->and(file_exists(public_path('images/Website.png')))->toBeTrue()
        ->and(file_exists(public_path('images/IndustryBOM.png')))->toBeFalse();
});

test('configurations no longer have CEO or terms and conditions columns', function () {
    expect(Schema::hasColumn('configurations', 'ceo_name'))->toBeFalse()
        ->and(Schema::hasColumn('configurations', 'ceo_message'))->toBeFalse()
        ->and(Schema::hasColumn('configurations', 'ceo_photo'))->toBeFalse()
        ->and(Schema::hasColumn('configurations', 'terms_conditions'))->toBeFalse()
        ->and((new Configuration)->getFillable())->not->toContain('ceo_name', 'ceo_message', 'ceo_photo', 'terms_conditions');
});

test('the configuration edit page no longer sends CEO or terms and conditions fields', function () {
    Configuration::factory()->create();
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->get(route('admin.cms.configuration.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('configuration.name')
            ->missing('configuration.ceo_name')
            ->missing('configuration.ceo_message')
            ->missing('configuration.ceo_photo')
            ->missing('configuration.terms_conditions')
        );
});

test('updating configuration ignores submitted CEO and terms and conditions fields', function () {
    Storage::fake('public');
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), [
        'name' => 'Website',
        'email' => 'info@website.com',
        'ceo_name' => 'Jane Doe',
        'ceo_message' => 'Hello',
        'ceo_photo' => UploadedFile::fake()->image('ceo.png'),
        'terms_conditions' => 'All orders are subject to availability.',
        'status' => 'active',
        'is_archive' => false,
    ])->assertRedirect(route('admin.cms.configuration.edit'))->assertSessionHasNoErrors();

    expect(Configuration::query()->sole()->getAttributes())->not->toHaveKeys(['ceo_name', 'ceo_message', 'ceo_photo', 'terms_conditions'])
        ->and(Storage::disk('public')->allFiles('configurations'))->toBe([]);
});
