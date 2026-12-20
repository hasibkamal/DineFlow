<?php

use App\Modules\Order\Controllers\Admin\OrderController;
use App\Modules\Order\Controllers\Admin\TransactionController;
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

    Route::controller(OrderController::class)
        ->prefix('admin/orders/{order}')
        ->name('admin.orders.')
        ->group(function () {
            Route::post('/print-request', 'requestPrint')->name('print-request');
            Route::post('/payment', 'takePayment')->name('payment');
            Route::delete('/payment', 'markUnpaid')->name('payment.destroy');
            Route::post('/cancel', 'cancel')->name('cancel');
            Route::post('/decline-cancel', 'declineCancelRequest')->name('decline-cancel');
            Route::put('/items', 'updateItems')->name('items.update');
        });

    /*
    |--------------------------------------------------------------------------
    | Transactions
    |--------------------------------------------------------------------------
    */
    Route::controller(TransactionController::class)
        ->prefix('admin/transactions')
        ->name('admin.transactions.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('/uber', 'storeUberSales')->name('uber.store');
        });
});
