<?php

// app/Modules/CMS/Routes/api.php

use App\Modules\CMS\Controllers\Api\ConfigurationApiController;
use Illuminate\Support\Facades\Route;

Route::middleware(['api', 'auth:sanctum'])->prefix('api')->group(function () {
    Route::get('/cms/configurations', [ConfigurationApiController::class, 'index'])->name('api.cms.configurations.index');
    Route::get('/cms/configurations/{configuration}', [ConfigurationApiController::class, 'show'])->name('api.cms.configurations.show');
});
