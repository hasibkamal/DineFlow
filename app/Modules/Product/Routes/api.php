<?php

use App\Modules\Product\Controllers\Api\ProductApiController;
use App\Modules\Product\Controllers\Api\ProductCategoryApiController;
use Illuminate\Support\Facades\Route;

// Public lookup endpoints — used by admin forms (dropdowns) and frontend
// No auth required; data is non-sensitive active-only records
Route::middleware(['api'])->prefix('api')->group(function () {
    Route::get('/product-categories', [ProductCategoryApiController::class, 'index'])->name('api.product-categories.index');
});

// Protected endpoints — require Sanctum token
Route::middleware(['api', 'auth:sanctum'])->prefix('api')->group(function () {
    Route::get('/products', [ProductApiController::class, 'index'])->name('api.products.index');
    Route::get('/products/{product}', [ProductApiController::class, 'show'])->name('api.products.show');
});
