<?php

// app/Modules/CMS/Routes/admin.php

use App\Modules\CMS\Controllers\Admin\ConfigurationController;
use App\Modules\CMS\Controllers\Admin\TableController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth', 'check'])->group(function () {

    Route::resource('admin/cms/tables', TableController::class)
        ->only(['index', 'create', 'store', 'show', 'edit', 'update', 'destroy'])
        ->names('admin.cms.tables');

    Route::post('admin/cms/tables/{table}/toggle-active', [TableController::class, 'toggleActive'])
        ->name('admin.cms.tables.toggle-active');

    Route::prefix('admin/cms/configuration')
        ->name('admin.cms.configuration.')
        ->controller(ConfigurationController::class)
        ->group(function () {
            Route::get('/', 'edit')->name('edit');
            Route::put('/', 'update')->name('update');
        });
});
