<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_closes', function (Blueprint $table) {
            $table->id();
            // One close per business day; closing the day again replaces it.
            $table->date('business_date')->unique();

            // The day's sales when it was closed, in yen.
            $table->unsignedInteger('orders_count')->default(0);
            $table->unsignedInteger('sales_total')->default(0);
            $table->unsignedInteger('cash_total')->default(0);
            $table->unsignedInteger('card_total')->default(0);
            $table->unsignedInteger('paypay_total')->default(0);
            $table->unsignedInteger('uber_total')->default(0);

            // The cash drawer: opening cash, what should be there, what was counted.
            $table->unsignedInteger('opening_cash')->default(0);
            $table->unsignedInteger('expected_cash')->default(0);
            $table->unsignedInteger('counted_cash')->default(0);
            $table->integer('difference')->default(0);
            $table->json('cash_counts')->nullable();
            $table->string('note', 80)->nullable();

            $table->unsignedBigInteger('closed_by')->nullable();
            $table->dateTime('closed_at')->nullable();
            $table->defaultFields();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_closes');
    }
};
