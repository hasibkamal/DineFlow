<?php

use App\Modules\Print\Controllers\Admin\PrintJobController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'verified', 'check'])
    ->controller(PrintJobController::class)
    ->prefix('admin/print-requests')
    ->name('admin.print-requests.')
    ->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('/orders/{order}', 'store')->name('store');
        Route::post('/{printJob}/print', 'print')->name('print');
        Route::post('/{printJob}/done', 'done')->name('done');
    });
