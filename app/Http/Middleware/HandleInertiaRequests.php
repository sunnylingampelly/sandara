<?php

namespace App\Http\Middleware;

use App\Models\Achievement;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Certificate;
use App\Models\GalleryItem;
use App\Models\Office;
use App\Models\Page;
use App\Models\PressRelease;
use App\Models\TeamMember;
use App\Services\MediaService;
use App\Services\SettingsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /** @return array<string, mixed> */
    public function share(Request $request): array
    {
        $isAdmin = $request->is('admin', 'admin/*');
        $user = $request->user();

        return [
            ...parent::share($request),
            'appName' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role->value,
                    'roleLabel' => $user->role->label(),
                    'abilities' => $user->abilities(),
                ] : null,
            ],
            'flash' => fn () => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'enquiry' => $request->session()->get('enquiry'),
            ],
            'site' => $isAdmin ? null : fn () => $this->site(),
        ];
    }

    /** @return array<string, mixed> */
    private function site(): array
    {
        $settings = app(SettingsService::class)->all();
        $media = app(MediaService::class);

        $nav = Cache::remember('site-nav', now()->addMinutes(10), fn () => [
            'brands' => Brand::query()->active()->ordered()->get(['id', 'name', 'slug', 'type'])
                ->map->only(['name', 'slug'])->values()->all(),
            'categories' => Category::query()->active()->ordered()->get(['id', 'name', 'slug', 'icon'])
                ->map->only(['name', 'slug', 'icon'])->values()->all(),
            // Sections with nothing published yet are left out of the menus until content is added.
            'hidden' => [...array_keys(array_filter([
                '/brands' => ! Brand::query()->active()->exists(),
                '/gallery' => ! GalleryItem::query()->active()->exists(),
                '/team' => ! TeamMember::query()->active()->exists(),
                '/certificates' => ! Certificate::query()->active()->exists(),
                '/achievements' => ! Achievement::query()->active()->exists(),
                '/global-presence' => ! Office::query()->active()->exists(),
                '/press-releases' => ! PressRelease::query()->published()->exists(),
            ])),
            // Plus any built-in page (about, legal, brand guidelines) that was deleted or unpublished.
            ...$this->missingSystemPages()],
        ]);

        return [
            'name' => $settings['site_name'],
            'legalName' => $settings['legal_name'],
            'tagline' => $settings['tagline'],
            'phone' => $settings['primary_phone'] ?: null,
            'contactPerson' => $settings['contact_person'] ?: null,
            'email' => $settings['primary_email'],
            'whatsapp' => preg_replace('/\D+/', '', (string) $settings['whatsapp_number']) ?: null,
            'hours' => $settings['business_hours'] ?: null,
            'address' => $settings['head_office_address'],
            'location' => [
                'timezone' => config('sandara.timezone'),
                'timezoneLabel' => config('sandara.timezone_label'),
                'utcOffset' => config('sandara.utc_offset'),
                'locality' => config('sandara.locality'),
                'region' => config('sandara.region'),
                'mapUrl' => filled($settings['head_office_address'])
                    ? 'https://www.google.com/maps/search/?api=1&query='.rawurlencode(preg_replace('/\s*\R\s*/', ', ', trim($settings['head_office_address'])))
                    : null,
            ],
            'social' => array_filter([
                'facebook' => $settings['facebook_url'],
                'instagram' => $settings['instagram_url'],
                'linkedin' => $settings['linkedin_url'],
                'x' => $settings['x_url'],
                'youtube' => $settings['youtube_url'],
            ]),
            'logo' => $media->url('/images/sandara-logo-square.png'),
            'nav' => $nav,
            'year' => (int) date('Y'),
        ];
    }

    /** @return list<string> Hrefs of built-in pages that are not currently published. */
    private function missingSystemPages(): array
    {
        $published = Page::query()->where('is_published', true)->whereIn('slug', Page::SYSTEM_SLUGS)->pluck('slug')->all();

        return array_values(array_map(fn ($slug) => '/'.$slug, array_diff(Page::SYSTEM_SLUGS, $published)));
    }
}
