<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Table numbers may carry letters, such as 1A.
     */
    public function up(): void
    {
        Schema::table('tables', function (Blueprint $table) {
            $table->string('number', 20)->change();
        });
    }

    public function down(): void
    {
        Schema::table('tables', function (Blueprint $table) {
            $table->unsignedInteger('number')->change();
        });
    }
};
