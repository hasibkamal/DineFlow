<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group.
|
*/

Route::prefix('v1')->group(function () {
    // Auth Module API Routes
    require __DIR__.'/../app/Modules/Auth/Routes/api.php';

    // Module API Routes
    // require __DIR__.'/../app/Modules/Product/Routes/api.php';
    // require __DIR__.'/../app/Modules/Order/Routes/api.php';
    // require __DIR__.'/../app/Modules/Inventory/Routes/api.php';
    // require __DIR__.'/../app/Modules/Finance/Routes/api.php';
});
