<?php

use App\Modules\CMS\Controllers\Frontend\SettingsController;
use App\Modules\CMS\Controllers\Frontend\TableController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->name('cms.')->group(function () {
    Route::redirect('/', '/tables')->name('index');

    Route::middleware(['auth', 'check'])->group(function () {
        Route::get('/tables', [TableController::class, 'index'])->name('tables.index');
        Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');
    });
});
