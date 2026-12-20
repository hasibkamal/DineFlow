<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    /**
     * Products are now simply active or hidden, so the publish workflow and its
     * permission are gone: remove the permission from databases that still have it.
     */
    public function up(): void
    {
        $permissions = config('permission.table_names.permissions');

        if ($permissions && Schema::hasTable($permissions)) {
            DB::table($permissions)->where('name', 'product.publish')->delete();

            app(PermissionRegistrar::class)->forgetCachedPermissions();
        }
    }

    /**
     * The publish workflow is not restored.
     */
    public function down(): void
    {
        //
    }
};
