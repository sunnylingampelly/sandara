<?php

use App\Services\SettingsService;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Sets the company's contact number and contact person on sites where the
 * Settings page was already saved with these fields empty. Values an admin typed are kept.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (['primary_phone' => SettingsService::PHONE, 'contact_person' => SettingsService::CONTACT_PERSON] as $key => $value) {
            DB::table('settings')
                ->where('key', $key)
                ->where(fn ($q) => $q->whereNull('value')->orWhere('value', ''))
                ->update(['value' => $value, 'updated_at' => now()]);
        }

        Cache::forget('site-settings');
    }

    public function down(): void
    {
        // Content change only.
    }
};
