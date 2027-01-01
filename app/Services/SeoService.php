<?php

namespace App\Services;

use Illuminate\Support\Str;

/**
 * Builds the "seo" prop every public page receives. Rendered by resources/js/Components/Seo.tsx
 * (server-side when Inertia SSR is running) and by the Blade fallback in app.blade.php.
 */
class SeoService
{
    public function __construct(private SettingsService $settings) {}

    /**
     * @param  array{title?: string|null, description?: string|null, image?: string|null, type?: string, canonical?: string, noindex?: bool, jsonLd?: array<int, array<string, mixed>>}  $meta
     * @return array<string, mixed>
     */
    public function make(array $meta = []): array
    {
        $site = $this->settings->get('site_name', 'SANDARA Aung Co., Limited');
        $title = filled($meta['title'] ?? null) ? $meta['title'].' | '.$site : $site.' | '.$this->settings->get('tagline');
        $description = Str::limit(strip_tags((string) ($meta['description'] ?? $this->settings->get('default_description'))), 300);
        $image = $meta['image'] ?? app(MediaService::class)->url($this->settings->get('og_image')) ?: '/images/og-default.jpg';

        return [
            'title' => $title,
            'description' => $description,
            'canonical' => $meta['canonical'] ?? url()->current(),
            'image' => $image ? url($image) : null,
            'type' => $meta['type'] ?? 'website',
            'noindex' => (bool) ($meta['noindex'] ?? false),
            'jsonLd' => array_values(array_filter($meta['jsonLd'] ?? [])),
        ];
    }

    /** @return array<string, mixed> */
    public function organization(): array
    {
        $s = $this->settings->all();

        // Only publish facts the company has entered in Settings.
        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => $s['legal_name'] ?: $s['site_name'],
            'alternateName' => $s['legal_name'] !== $s['site_name'] ? $s['site_name'] : null,
            'url' => url('/'),
            'logo' => url('/images/sandara-logo-square.png'),
            'foundingDate' => $s['founded_year'] ?: null,
            'email' => $s['primary_email'] ?: null,
            'telephone' => $s['primary_phone'] ?: null,
            'contactPoint' => filled($s['primary_phone']) ? array_filter([
                '@type' => 'ContactPoint',
                'contactType' => 'sales',
                'telephone' => $s['primary_phone'],
                'name' => $s['contact_person'] ?: null,
                'areaServed' => 'Worldwide',
                'availableLanguage' => 'English',
            ]) : null,
            'address' => filled($s['head_office_address']) ? [
                '@type' => 'PostalAddress',
                'streetAddress' => preg_replace('/\s*\R\s*/', ', ', trim(str_ireplace(config('sandara.region'), '', $s['head_office_address'])), -1),
                'addressLocality' => config('sandara.locality'),
                'addressRegion' => config('sandara.region'),
                'addressCountry' => config('sandara.country_code'),
            ] : null,
            'areaServed' => 'Worldwide',
            'sameAs' => array_values(array_filter([$s['facebook_url'], $s['instagram_url'], $s['linkedin_url'], $s['x_url'], $s['youtube_url']])) ?: null,
        ], fn ($v) => $v !== null && $v !== '');
    }

    /**
     * @param  array<int, array{name: string, url: string}>  $items
     * @return array<string, mixed>
     */
    public function breadcrumbs(array $items): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => array_map(fn ($item, $i) => [
                '@type' => 'ListItem', 'position' => $i + 1, 'name' => $item['name'], 'item' => url($item['url']),
            ], $items, array_keys($items)),
        ];
    }
}
