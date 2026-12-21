<?php

use App\Modules\Report\Controllers\Admin\DailyCloseController;
use App\Modules\Report\Controllers\Admin\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'verified', 'check'])
    ->prefix('admin/reports')
    ->name('admin.reports.')
    ->group(function () {
        Route::controller(ReportController::class)->group(function () {
            Route::get('/item-sales', 'itemSales')->name('item-sales');
            Route::get('/item-summary', 'itemSummary')->name('item-summary');
            Route::get('/daily-sales', 'dailySales')->name('daily-sales');
        });

        Route::controller(DailyCloseController::class)
            ->prefix('daily-close')
            ->name('daily-close.')
            ->group(function () {
                Route::get('/', 'index')->name('index');
                Route::post('/', 'store')->name('store');
            });
    });
