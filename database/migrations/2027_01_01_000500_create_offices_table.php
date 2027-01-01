<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('offices', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('country');
            $table->char('country_code', 2);
            $table->string('city')->nullable();
            $table->text('address')->nullable();
            $table->string('phone', 32)->nullable();
            $table->string('email')->nullable();
            $table->string('map_url', 500)->nullable();
            $table->string('entity_type')->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_headquarters')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'sort_order']);
            $table->index('country_code');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('offices');
    }
};
