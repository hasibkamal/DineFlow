<?php

use App\Modules\Product\Controllers\Admin\ProductCategoryController;
use App\Modules\Product\Controllers\Admin\ProductController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Products
    |--------------------------------------------------------------------------
    */
    Route::resource('admin/products', ProductController::class)
        ->only(['index', 'create', 'store', 'show', 'edit', 'update', 'destroy'])
        ->names('admin.products');

    Route::controller(ProductController::class)
        ->prefix('admin/products')
        ->name('admin.products.')
        ->group(function () {
            Route::post('/reorder', 'reorder')->name('reorder');
            Route::post('/{product}/toggle-active', 'toggleActive')->name('toggle-active');
        });

    /*
    |--------------------------------------------------------------------------
    | Product Master Data
    |--------------------------------------------------------------------------
    */
    Route::post('admin/product-categories/reorder', [ProductCategoryController::class, 'reorder'])
        ->name('admin.product-categories.reorder');
    Route::resource('admin/product-categories', ProductCategoryController::class)
        ->only(['index', 'create', 'store', 'show', 'edit', 'update', 'destroy'])
        ->names('admin.product-categories');
    Route::post('admin/product-categories/{productCategory}/move', [ProductCategoryController::class, 'move'])
        ->name('admin.product-categories.move');
});
