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
        'restaurant_name' => 'Website',
        'logo' => UploadedFile::fake()->image('logo.png'),
        'status' => 'active',
        'is_archive' => false,
    ])->assertRedirect(route('admin.cms.configuration.edit'));

    $this->assertDatabaseHas('configurations', [
        'restaurant_name' => 'Website',
    ]);

    $configuration = Configuration::query()->first();
    expect($configuration->logo)->not->toBeNull();
});

test('updating configuration clears the configuration cache', function () {
    Cache::put('configuration', ['stale' => true], 3600);
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), [
        'restaurant_name' => 'Website',
        'status' => 'active',
        'is_archive' => false,
    ]);

    expect(Cache::has('configuration'))->toBeFalse();
});

test('configurations no longer have the website, contact or social link columns', function () {
    $removed = ['name', 'description', 'favicon', 'website', 'email', 'phone', 'address', 'copyright', 'facebook', 'youtube', 'twitter', 'instagram', 'linkedin', 'pinterest', 'google_plus'];

    foreach ($removed as $column) {
        expect(Schema::hasColumn('configurations', $column))->toBeFalse();
    }

    expect(Schema::hasColumn('configurations', 'restaurant_name'))->toBeTrue()
        ->and((new Configuration)->getFillable())->not->toContain(...$removed);
});

test('updating configuration ignores the removed website and contact fields', function () {
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), [
        'restaurant_name' => 'DineFlow',
        'email' => 'not-an-email',
        'phone' => '+1 800 000 0000',
        'facebook' => 'https://facebook.com/website',
    ])->assertSessionHasNoErrors();

    expect(Configuration::query()->sole()->getAttributes())->not->toHaveKeys(['email', 'phone', 'facebook'])
        ->and(Configuration::query()->sole()->restaurant_name)->toBe('DineFlow');

    $this->get(route('admin.cms.configuration.edit'))
        ->assertInertia(fn ($page) => $page
            ->where('configuration.restaurant_name', 'DineFlow')
            ->missing('configuration.name')
            ->missing('configuration.phone')
            ->missing('configuration.favicon')
            ->missing('configuration.social_links'));
});

test('the seeded configuration uses the app name and the default receipt settings', function () {
    $this->seed(ConfigurationSeeder::class);

    $configuration = Configuration::query()->firstOrFail();

    expect($configuration->restaurant_name)->toBe(config('app.name'))
        ->and($configuration->receipt_footer)->toBe('Thank You')
        ->and($configuration->receipt_credit)->toBe('© '.date('Y').' '.config('app.name'))
        ->and($configuration->tax_dine_in)->toBe(10)
        ->and($configuration->tax_takeout)->toBe(8)
        ->and($configuration->paper_width)->toBe(80)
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
            ->has('configuration.restaurant_name')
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
        'restaurant_name' => 'Website',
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

test('the receipt, tax and printing settings are saved', function () {
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), [
        'restaurant_name' => 'DineFlow Kitchen',
        'registration_number' => 'T1234567890123',
        'receipt_footer' => 'Thank You',
        'receipt_credit' => 'See you again',
        'tax_dine_in' => 10,
        'tax_takeout' => 8,
        'paper_width' => 58,
        'auto_print_kitchen' => '0',
        'auto_print_receipt' => '1',
        'kitchen_prices' => '1',
    ])->assertSessionHasNoErrors();

    $configuration = Configuration::query()->sole();

    expect($configuration->registration_number)->toBe('T1234567890123')
        ->and($configuration->receipt_footer)->toBe('Thank You')
        ->and($configuration->receipt_credit)->toBe('See you again')
        ->and($configuration->tax_dine_in)->toBe(10)
        ->and($configuration->tax_takeout)->toBe(8)
        ->and($configuration->paper_width)->toBe(58)
        ->and($configuration->auto_print_kitchen)->toBeFalse()
        ->and($configuration->auto_print_receipt)->toBeTrue()
        ->and($configuration->kitchen_prices)->toBeTrue();

    $this->get(route('admin.cms.configuration.edit'))
        ->assertInertia(fn ($page) => $page
            ->where('configuration.paper_width', 58)
            ->where('configuration.kitchen_prices', true)
            ->where('configuration.registration_number', 'T1234567890123'));
});

test('settings left out of the request fall back to the defaults', function () {
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), ['restaurant_name' => 'DineFlow'])->assertSessionHasNoErrors();

    $configuration = Configuration::query()->sole();

    expect($configuration->tax_dine_in)->toBe(10)
        ->and($configuration->tax_takeout)->toBe(8)
        ->and($configuration->paper_width)->toBe(80)
        ->and($configuration->auto_print_kitchen)->toBeTrue()
        ->and($configuration->auto_print_receipt)->toBeFalse();
});

test('the receipt and tax settings are validated', function (array $input, string $field) {
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), $input)->assertSessionHasErrors($field);
})->with([
    'registration number without T' => [['registration_number' => '1234567890123'], 'registration_number'],
    'registration number too short' => [['registration_number' => 'T123'], 'registration_number'],
    'tax over 100' => [['tax_dine_in' => 101], 'tax_dine_in'],
    'negative tax' => [['tax_takeout' => -1], 'tax_takeout'],
    'other paper width' => [['paper_width' => 72], 'paper_width'],
]);

test('saving without a status keeps the configuration active', function () {
    $this->actingAs(createUserWithConfigurationPermissions());

    $this->put(route('admin.cms.configuration.update'), ['restaurant_name' => 'DineFlow'])->assertSessionHasNoErrors();
    $this->get(route('admin.cms.configuration.edit'))->assertOk();

    expect(Configuration::query()->sole()->status->value)->toBe('active');
});
