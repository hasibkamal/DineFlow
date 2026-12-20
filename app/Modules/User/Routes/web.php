<?php

use App\Modules\User\Controllers\Frontend\UserProfileController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function () {
    Route::get('/pending', [UserProfileController::class, 'pending'])
        ->name('pending');

    Route::get('/inactive', [UserProfileController::class, 'inactive'])
        ->name('inactive');

    Route::get('/suspended', [UserProfileController::class, 'suspended'])
        ->name('suspended');

    Route::get('/not-found', [UserProfileController::class, 'notFound'])
        ->name('not-found');
});

Route::middleware(['web', 'auth', 'verified'])->group(function () {
    Route::get('/profile', [UserProfileController::class, 'profile'])
        ->name('profile');

    Route::get('/edit-profile', [UserProfileController::class, 'edit'])
        ->name('edit-profile');

    Route::put('/edit-profile', [UserProfileController::class, 'update']);

    Route::get('/change-password', [UserProfileController::class, 'changePassword'])
        ->name('change-password');

    Route::put('/change-password', [UserProfileController::class, 'updatePassword']);
});
