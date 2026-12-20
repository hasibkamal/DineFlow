<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Menu items as the staff and admin screens need them: an English and optional
     * Japanese name, a photo or drawn dish, a tax-included price in whole yen, and
     * a status of active (on the staff menu) or hidden.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('category_id')->nullable()->index();
            $table->string('name');
            $table->string('name_ja')->nullable();
            $table->string('slug')->unique()->index();
            $table->string('image')->nullable();
            $table->string('art', 60)->nullable();
            $table->unsignedInteger('price')->default(0);
            $table->unsignedInteger('sort_order')->nullable();
            $table->defaultFields();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
