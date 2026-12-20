<?php

use App\Modules\User\Controllers\Admin\UserProfileController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {
    Route::resource('admin/users', UserProfileController::class)
        ->only(['index', 'create', 'store', 'show', 'edit', 'update'])
        ->parameter('users', 'userProfile')
        ->names('users');

    Route::delete('admin/users/{user}', [UserProfileController::class, 'destroy'])
        ->name('users.destroy');

    Route::controller(UserProfileController::class)
        ->prefix('admin/users')
        ->name('users.')
        ->group(function () {
            Route::post('/{user}/activate', 'activate')->name('activate');
            Route::post('/{user}/deactivate', 'deactivate')->name('deactivate');
            Route::post('/{user}/suspend', 'suspend')->name('suspend');
        });
});
