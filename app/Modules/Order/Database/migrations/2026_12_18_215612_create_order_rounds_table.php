<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_rounds', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->unsignedBigInteger('order_id')->nullable()->index();
            $table->string('table_number')->nullable();
            $table->tinyInteger('is_printed')->default(0);
            $table->defaultFields();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_rounds');
    }
};
