<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_number')->unique()->nullable();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('order_type')->default('restaurant')->nullable();
            $table->string('table_number')->nullable()->index();
            $table->decimal('total_amount', 12, 2)->nullable();
            $table->decimal('paid_amount', 12, 2)->nullable();
            $table->string('payment_method')->nullable();
            $table->decimal('card_amount', 12, 2)->nullable();
            $table->decimal('cash_amount', 12, 2)->nullable();
            $table->decimal('paypay_amount', 12, 2)->nullable();
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid');
            $table->enum('order_status', ['pending', 'prepare', 'completed', 'cancel-request', 'canceled'])->default('pending');
            $table->string('cancel_reason')->nullable();
            $table->dateTime('order_date')->nullable();
            $table->dateTime('paid_at')->nullable();
            $table->tinyInteger('print_request')->default(0);
            $table->defaultFields();

            $table->index(['order_status', 'order_date']);
            $table->index(['order_status', 'paid_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
