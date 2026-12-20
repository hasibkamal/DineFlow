<?php

use App\Modules\CMS\Enums\CmsPermission;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

test('the search keywords table does not exist', function () {
    expect(Schema::hasTable('search_keywords'))->toBeFalse();
});

test('no search keyword routes, permissions or helper remain', function () {
    $routeNames = collect(Route::getRoutes()->getRoutes())->map(fn ($route): string => (string) $route->getName());

    expect($routeNames->filter(fn (string $name): bool => str_contains($name, 'search-keywords'))->all())->toBe([])
        ->and(collect(CmsPermission::values())->filter(fn (string $value): bool => str_starts_with($value, 'cms.search-keyword.'))->all())->toBe([])
        ->and(function_exists('saveSearchKeyword'))->toBeFalse();
});

test('searching the storefront product list still works', function () {
    $this->withoutVite();

    $this->get(route('products.index', ['search' => 'steel pipe']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('filters.search', 'steel pipe'));
});
