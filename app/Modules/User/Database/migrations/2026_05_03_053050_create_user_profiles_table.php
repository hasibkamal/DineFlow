<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('user_profiles', function (Blueprint $table) {
            $table->id();
            $table->integer('user_id')->index();
            $table->integer('customer_id')->nullable()->index();
            $table->integer('company_id')->nullable()->index();
            $table->integer('vendor_id')->nullable()->index();
            $table->string('designation')->nullable();
            $table->string('code')->nullable();
            $table->string('alternative_email')->nullable();
            $table->string('alternative_phone')->nullable();
            $table->date('dob')->nullable();
            $table->string('blood_group', 10)->nullable();
            $table->string('nid')->nullable();
            $table->string('passport')->nullable();
            $table->string('birth_certificate')->nullable();
            $table->string('tin')->nullable();
            $table->string('photo')->nullable();

            // Address
            $table->text('address')->nullable();
            $table->string('post_code', 20)->nullable();
            $table->string('country', 100)->nullable();
            $table->string('division', 100)->nullable();
            $table->string('city', 100)->nullable();
            $table->string('area', 100)->nullable();
            $table->string('zone', 100)->nullable();

            $table->string('preferred_language', 10)->default('en');
            $table->text('remarks')->nullable();

            // Activity
            $table->dateTime('last_login_at')->nullable();
            $table->string('last_login_ip', 45)->nullable();

            $table->defaultFields();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_profiles');
    }
};
