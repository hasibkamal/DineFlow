<?php

use App\Modules\Notification\Controllers\Admin\NotificationController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {
    Route::get('admin/notifications', [NotificationController::class, 'index'])
        ->name('admin.notifications.index');

    Route::post('admin/notifications/test', [NotificationController::class, 'sendTest'])
        ->name('admin.notifications.test');
});
