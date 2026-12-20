<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    /**
     * Sliders, testimonials and error logs were removed from the CMS module:
     * drop their tables and permissions from databases that still have them.
     */
    public function up(): void
    {
        Schema::dropIfExists('sliders');
        Schema::dropIfExists('testimonials');
        Schema::dropIfExists('error_logs');

        $permissions = config('permission.table_names.permissions');

        if ($permissions && Schema::hasTable($permissions)) {
            DB::table($permissions)
                ->where('name', 'like', 'cms.slider.%')
                ->orWhere('name', 'like', 'cms.testimonial.%')
                ->orWhere('name', 'cms.error-log.view')
                ->delete();

            app(PermissionRegistrar::class)->forgetCachedPermissions();
        }
    }

    /**
     * The removed features are not restored.
     */
    public function down(): void
    {
        //
    }
};
