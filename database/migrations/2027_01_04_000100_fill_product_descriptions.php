<?php

use Database\Seeders\ProductCopy;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;

/** Adds the starting summary and description to seeded products that have none yet. */
return new class extends Migration
{
    public function up(): void
    {
        ProductCopy::fillEmpty();
        Cache::forget('sitemap.xml');
    }

    public function down(): void
    {
        // Content change only.
    }
};
