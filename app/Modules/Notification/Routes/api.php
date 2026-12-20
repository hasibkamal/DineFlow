<?php

use App\Modules\Notification\Controllers\Api\NotificationApiController;
use Illuminate\Support\Facades\Route;

Route::middleware(['api', 'auth:sanctum'])->prefix('api')->group(function () {
    Route::get('/notifications/channels', [NotificationApiController::class, 'channels'])->name('api.notifications.channels');
});
