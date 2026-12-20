<?php

use App\Modules\Order\Controllers\Frontend\OrderController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'check'])->group(function () {
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::post('/orders', [OrderController::class, 'store'])->name('orders.store');
});
