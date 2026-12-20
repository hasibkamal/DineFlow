<?php

use App\Modules\CMS\Database\Factories\ConfigurationFactory;
use App\Modules\Product\Models\ProductCategory;

beforeEach(function () {
    $this->withoutVite();

    // HandleInertiaRequests shares site configuration on every request, and these
    // pages read the site name and contact details from it.
    ConfigurationFactory::new()->create();
});

test('guests can view the about us page', function () {
    $response = $this->get(route('cms.about.index'));

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('CMS/Frontend/page/about-us', false)
    );
});

test('about us page passes the live category count', function () {
    ProductCategory::factory()->count(2)->create();
    ProductCategory::factory()->create(['status' => 'inactive']);

    $response = $this->get(route('cms.about.index'));

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->missing('catalogueCounts.departments')
        ->where('catalogueCounts.categories', 2)
        ->missing('catalogueCounts.sub_categories')
    );
});

test('guests can view the help center page', function () {
    $response = $this->get(route('cms.help.index'));

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('CMS/Frontend/page/Help', false)
    );
});

test('guests can view the contact page', function () {
    $response = $this->get(route('cms.contact.index'));

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('CMS/Frontend/page/contact-us', false)
    );
});

test('guests can view the privacy policy page', function () {
    $response = $this->get(route('cms.privacy-policy.index'));

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('CMS/Frontend/page/privacy-policy', false)
    );
});

test('guests can view the terms and conditions page', function () {
    expect(route('cms.terms-conditions.index', absolute: false))->toBe('/terms-and-conditions');

    $response = $this->get('/terms-and-conditions');

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('CMS/Frontend/page/terms-conditions', false)
    );
});

test('guests can view the corporate social responsibility page', function () {
    expect(route('cms.csr.index', absolute: false))->toBe('/care');

    $response = $this->get('/care');

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('CMS/Frontend/page/csr', false)
    );
});

test('guests can view the return and refund rules page', function () {
    expect(route('cms.return-refund.index', absolute: false))->toBe('/return-refund-rules');

    $response = $this->get('/return-refund-rules');

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->component('CMS/Frontend/page/return-refund', false)
    );
});
