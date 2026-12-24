<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('print_jobs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('order_id')->index();
            $table->unsignedBigInteger('round_id')->nullable()->index();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('kind', 20);
            $table->unsignedTinyInteger('copies')->default(1);
            $table->string('print_status', 20)->default('waiting');
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->string('error')->nullable();
            $table->dateTime('printed_at')->nullable();
            $table->defaultFields();

            $table->index(['print_status', 'kind']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('print_jobs');
    }
};
