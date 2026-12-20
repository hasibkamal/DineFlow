<?php

use App\Modules\Dashboard\Controllers\Admin\DashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {
    Route::get('/admin/dashboard/core', [DashboardController::class, 'index'])
        ->name('admin.dashboard.core');
});
