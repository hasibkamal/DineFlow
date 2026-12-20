<?php

use App\Modules\Auth\Controllers\Api\PermissionApiController;
use App\Modules\Auth\Controllers\Api\RoleApiController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Core Auth API Routes
|--------------------------------------------------------------------------
|
| API v1 routes with Sanctum token support.
|
*/

Route::middleware(['auth:sanctum', 'check'])->group(function () {
    // Roles & permissions (read-only, for dropdowns elsewhere in the app)
    Route::get('/roles', [RoleApiController::class, 'index'])->name('api.roles.index');
    Route::get('/permissions', [PermissionApiController::class, 'index'])->name('api.permissions.index');
});
