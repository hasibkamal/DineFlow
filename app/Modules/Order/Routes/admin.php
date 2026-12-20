<?php

use App\Modules\Order\Controllers\Admin\OrderController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Orders
    |--------------------------------------------------------------------------
    */
    Route::resource('admin/orders', OrderController::class)
        ->only(['index', 'show', 'edit', 'update', 'destroy'])
        ->names('admin.orders');

    Route::post('admin/orders/{order}/print-request', [OrderController::class, 'requestPrint'])
        ->name('admin.orders.print-request');
});
