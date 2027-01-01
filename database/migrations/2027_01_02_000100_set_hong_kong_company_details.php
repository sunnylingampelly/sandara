<?php

use App\Services\SettingsService;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Fills in the Hong Kong company details (from the business registration certificate)
 * on sites where Settings were already saved. A value is only replaced while it is still
 * empty or still the old placeholder, so anything an admin typed is kept.
 */
return new class extends Migration
{
    private const OLD_ABOUT_SUMMARY = 'Sandara is an agricultural trading and food supply company serving wholesale buyers, distributors and food businesses.';

    private const ABOUT_SUMMARY = 'Sandara is a Hong Kong agricultural trading and food supply company serving wholesale buyers, distributors and food businesses around the world.';

    private const OLD_ABOUT_INTRO = 'Sandara connects growers, processors and food businesses with the buyers who need reliable supply. We work with importers, wholesalers, distributors and manufacturers who value consistent quality and clear communication.';

    private const ABOUT_INTRO = 'Sandara (San Dara Aung Company Limited) is a trading company registered in Hong Kong, with its office in Sheung Wan. We connect growers, processors and food businesses with the buyers who need reliable supply, and work with importers, wholesalers, distributors and manufacturers who value consistent quality and clear communication.';

    public function up(): void
    {
        $updates = [
            'legal_name' => [SettingsService::LEGAL_NAME, ['', 'Sandara']],
            'head_office_address' => [SettingsService::ADDRESS, ['']],
            'tagline' => [SettingsService::TAGLINE, ['', 'Agricultural trading and food supply']],
            'hero_subtitle' => [SettingsService::HERO_SUBTITLE, ['', 'Sandara sources, grades and ships grains, spices, nuts, seafood and packaged foods for importers, distributors and food manufacturers.']],
            'default_description' => [SettingsService::DESCRIPTION, ['', 'Sandara is an agricultural trading and food supply company. Browse grains, pulses, spices, nuts, seafood and processed foods, and request a quotation.']],
        ];

        foreach ($updates as $key => [$value, $replaceable]) {
            DB::table('settings')
                ->where('key', $key)
                ->where(fn ($q) => $q->whereNull('value')->orWhereIn('value', $replaceable))
                ->update(['value' => $value, 'updated_at' => now()]);
        }

        // The seeded About page: update the wording only if nobody has edited it.
        $about = DB::table('pages')->where('slug', 'about')->first();
        if ($about) {
            DB::table('pages')->where('id', $about->id)->update([
                'summary' => $about->summary === self::OLD_ABOUT_SUMMARY ? self::ABOUT_SUMMARY : $about->summary,
                'body' => str_replace(self::OLD_ABOUT_INTRO, self::ABOUT_INTRO, (string) $about->body),
            ]);
        }

        Cache::forget('site-settings');
        Cache::forget('site-nav');
    }

    public function down(): void
    {
        // Content change only; nothing to undo structurally.
    }
};
