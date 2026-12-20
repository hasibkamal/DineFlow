<?php

use App\Modules\User\Controllers\Api\UserProfileApiController;
use Illuminate\Support\Facades\Route;

Route::middleware(['api', 'auth:sanctum'])->prefix('api')->group(function () {
    Route::get('/users', [UserProfileApiController::class, 'index'])->name('api.users.index');
    Route::get('/users/{user}', [UserProfileApiController::class, 'show'])->name('api.users.show');
});
