<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Editable site-wide settings (contact details, social links, homepage copy, SEO defaults).
 */
class SettingsService
{
    private const CACHE_KEY = 'site-settings';

    /** Company details from the Hong Kong business registration certificate. */
    public const PHONE = '+447458643786';

    public const CONTACT_PERSON = 'Vo Tanh Truc';

    public const LEGAL_NAME = 'SANDARA Aung Co., Limited';

    public const ADDRESS = "No. 5, 17/F, Strand 50\n50 Bonham Strand, Sheung Wan\nHong Kong";

    public const TAGLINE = 'International merchant trading from Hong Kong';

    public const HERO_TITLE = 'Agricultural commodities and food products, traded worldwide';

    public const HERO_SUBTITLE = 'Based in Hong Kong, SANDARA Aung Co., Limited is an international merchant trading company. We source, grade, procure and ship grains, spices, areca nuts, seafood and packaged foods for importers, wholesalers, distributors and food manufacturers.';

    public const DESCRIPTION = 'SANDARA Aung Co., Limited is a Hong Kong merchant trading company sourcing, grading and shipping grains, spices, areca nuts, seafood and packaged foods worldwide.';

    /**
     * Definition of every setting: group => key => [label, type, default, help].
     *
     * @return array<string, array<string, array{label: string, type: string, default: string|null, help?: string}>>
     */
    public function schema(): array
    {
        return [
            'general' => [
                'site_name' => ['label' => 'Site name', 'type' => 'text', 'default' => 'SANDARA Aung Co., Limited'],
                'legal_name' => ['label' => 'Registered company name', 'type' => 'text', 'default' => self::LEGAL_NAME],
                'tagline' => ['label' => 'Tagline', 'type' => 'text', 'default' => self::TAGLINE],
                'founded_year' => ['label' => 'Year founded', 'type' => 'text', 'default' => '', 'help' => 'Shown as "years in trade" on the homepage. Leave empty to hide.'],
            ],
            'contact' => [
                'contact_person' => ['label' => 'Contact person', 'type' => 'text', 'default' => self::CONTACT_PERSON, 'help' => 'Name shown next to the phone number. Leave empty to hide.'],
                'primary_phone' => ['label' => 'Main phone number', 'type' => 'text', 'default' => self::PHONE, 'help' => 'International format, e.g. +85212345678. Used for tap-to-call. Leave empty to hide call buttons.'],
                'primary_email' => ['label' => 'Main email address', 'type' => 'email', 'default' => ''],
                'whatsapp_number' => ['label' => 'WhatsApp number', 'type' => 'text', 'default' => '', 'help' => 'Leave empty to hide all WhatsApp buttons. Only add a number the company has approved.'],
                'business_hours' => ['label' => 'Business hours', 'type' => 'text', 'default' => ''],
                'head_office_address' => ['label' => 'Registered office address', 'type' => 'textarea', 'default' => self::ADDRESS, 'help' => 'One line per row, as on the business registration certificate. Leave empty to hide the address.'],
            ],
            'social' => [
                'facebook_url' => ['label' => 'Facebook', 'type' => 'url', 'default' => ''],
                'instagram_url' => ['label' => 'Instagram', 'type' => 'url', 'default' => ''],
                'linkedin_url' => ['label' => 'LinkedIn', 'type' => 'url', 'default' => ''],
                'x_url' => ['label' => 'X (Twitter)', 'type' => 'url', 'default' => ''],
                'youtube_url' => ['label' => 'YouTube', 'type' => 'url', 'default' => ''],
            ],
            'homepage' => [
                'hero_title' => ['label' => 'Hero heading', 'type' => 'text', 'default' => self::HERO_TITLE],
                'hero_subtitle' => ['label' => 'Hero introduction', 'type' => 'textarea', 'default' => self::HERO_SUBTITLE],
                'hero_image' => ['label' => 'Hero photograph', 'type' => 'image', 'default' => '', 'help' => 'Use an authentic company photograph (warehouse, produce or team). Landscape, at least 1600px wide.'],
                'stat_export_volume' => ['label' => 'Annual export volume (optional)', 'type' => 'text', 'default' => '', 'help' => 'Only publish a verified figure, e.g. "USD 20M+". Leave empty to hide.'],
            ],
            'seo' => [
                'default_description' => ['label' => 'Default meta description', 'type' => 'textarea', 'default' => self::DESCRIPTION],
                'og_image' => ['label' => 'Default social sharing image', 'type' => 'image', 'default' => ''],
                'google_site_verification' => ['label' => 'Google Search Console verification code', 'type' => 'text', 'default' => ''],
            ],
        ];
    }

    /** @return array<string, string|null> */
    public function all(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $defaults = [];
            foreach ($this->schema() as $fields) {
                foreach ($fields as $key => $def) {
                    $defaults[$key] = $def['default'];
                }
            }
            $stored = Setting::query()->pluck('value', 'key')->all();

            return array_merge($defaults, array_intersect_key($stored, $defaults));
        });
    }

    public function get(string $key, ?string $fallback = null): ?string
    {
        return $this->all()[$key] ?? $fallback;
    }

    /** @param array<string, string|null> $values */
    public function setMany(array $values): void
    {
        $groups = [];
        foreach ($this->schema() as $group => $fields) {
            foreach (array_keys($fields) as $key) {
                $groups[$key] = $group;
            }
        }

        DB::transaction(function () use ($values, $groups) {
            foreach ($values as $key => $value) {
                if (! isset($groups[$key])) {
                    continue;
                }
                Setting::query()->updateOrCreate(['key' => $key], ['group' => $groups[$key], 'value' => $value]);
            }
        });

        $this->flush();
    }

    public function flush(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
