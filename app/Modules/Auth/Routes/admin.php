<?php

use App\Modules\Auth\Controllers\Admin\PermissionController;
use App\Modules\Auth\Controllers\Admin\ProfileController;
use App\Modules\Auth\Controllers\Admin\RoleController;
use App\Modules\Auth\Controllers\Admin\SecurityController;
use App\Modules\Auth\Controllers\Admin\UserRoleController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Auth Admin Routes
|--------------------------------------------------------------------------
|
| Admin panel routes for managing roles, permissions, user-role
| assignments, and the authenticated user's profile/security settings.
| Rendered via Inertia.
|
*/

Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {
    Route::resource('admin/roles', RoleController::class)
        ->only(['index', 'create', 'store', 'show', 'edit', 'update', 'destroy'])
        ->names('admin.roles');

    Route::resource('admin/permissions', PermissionController::class)
        ->only(['index', 'create', 'store', 'show', 'edit', 'update', 'destroy'])
        ->names('admin.permissions');

    Route::resource('admin/user-roles', UserRoleController::class)
        ->only(['index', 'show', 'edit', 'update'])
        ->parameter('user-roles', 'user')
        ->names('admin.user-roles');
});

Route::middleware(['web', 'auth', 'check'])->group(function () {
    Route::prefix('admin/profile')
        ->name('profile.')
        ->controller(ProfileController::class)
        ->group(function () {
            Route::get('/', 'edit')->name('edit');
            Route::patch('/', 'update')->name('update');
        });
});

Route::middleware(['web', 'auth', 'verified', 'check'])->group(function () {
    Route::delete('admin/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::prefix('admin/security')
        ->name('security.')
        ->controller(SecurityController::class)
        ->group(function () {
            Route::get('/', 'edit')->name('edit');
            Route::put('/', 'update')->name('update')->middleware('throttle:6,1');
        });
});
