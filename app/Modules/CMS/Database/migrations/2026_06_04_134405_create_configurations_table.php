<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('configurations', function (Blueprint $table) {
            $table->id();

            // General
            $table->string('restaurant_name')->nullable();
            $table->string('logo')->nullable();

            // Receipt
            $table->string('registration_number', 20)->nullable();
            $table->string('receipt_footer')->nullable();
            $table->string('receipt_credit')->nullable();

            // Tax included in prices, in percent
            $table->unsignedTinyInteger('tax_dine_in')->default(10);
            $table->unsignedTinyInteger('tax_takeout')->default(8);

            // Printing
            $table->unsignedTinyInteger('paper_width')->default(80);
            $table->boolean('auto_print_kitchen')->default(true);
            $table->boolean('auto_print_receipt')->default(false);
            $table->boolean('kitchen_prices')->default(false);

            $table->defaultFields();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('configurations');
    }
};
