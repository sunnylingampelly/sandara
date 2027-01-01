<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Certificate;
use App\Models\Office;
use App\Models\PressRelease;
use App\Models\Product;
use App\Services\MediaService;
use App\Services\SeoService;
use App\Services\SettingsService;
use App\Support\Presenter;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(SettingsService $settings, SeoService $seo, MediaService $media): Response
    {
        $s = $settings->all();
        $offices = Office::query()->active()->ordered()->get();
        $activeProducts = Product::query()->active();

        // Each figure appears only when it is backed by real data or a setting the company entered.
        $countries = $offices->pluck('country_code')->unique()->count();
        $brandCount = Brand::query()->active()->count();
        $productCount = (clone $activeProducts)->count();
        $categoryCount = Category::query()->active()->count();
        $stats = array_values(array_filter([
            preg_match('/^\d{4}$/', (string) $s['founded_year']) ? ['value' => max(1, (int) date('Y') - (int) $s['founded_year']).'+', 'label' => 'Years in trade'] : null,
            $countries > 0 ? ['value' => (string) $countries, 'label' => 'Countries with offices'] : null,
            $productCount > 0 ? ['value' => (string) $productCount, 'label' => 'Products listed'] : null,
            $categoryCount > 0 ? ['value' => (string) $categoryCount, 'label' => 'Product categories'] : null,
            $brandCount > 0 ? ['value' => (string) $brandCount, 'label' => 'Brands'] : null,
            filled($s['stat_export_volume']) ? ['value' => $s['stat_export_volume'], 'label' => 'Annual export volume'] : null,
        ]));

        return Inertia::render('Public/Home', [
            'seo' => $seo->make(['jsonLd' => [$seo->organization()]]),
            'hero' => [
                'title' => $s['hero_title'],
                'subtitle' => $s['hero_subtitle'],
                'image' => $media->url($s['hero_image'] ?: '/images/stock/hong-kong-port.jpg'),
                'customImage' => filled($s['hero_image']),
            ],
            'stats' => $stats,
            'categories' => Category::query()->active()->ordered()
                ->withCount(['products' => fn ($q) => $q->active()])
                ->get()->map(fn ($c) => Presenter::category($c)),
            'featured' => Product::query()->active()->where('is_featured', true)->ordered()
                ->with(['primaryImage', 'category:id,name,slug,icon'])->limit(8)->get()
                ->map(fn ($p) => Presenter::productCard($p)),
            'brands' => Brand::query()->active()->ordered()->get()->map(fn ($b) => Presenter::brandCard($b)),
            'offices' => $offices->map(fn ($o) => Presenter::office($o)),
            'certificates' => Certificate::query()->active()->ordered()->limit(6)->get(['id', 'title', 'country', 'type', 'image_path', 'document_path']),
            'press' => PressRelease::query()->published()->latest('published_at')->limit(3)->get()
                ->map(fn ($p) => Presenter::pressCard($p)),
        ]);
    }
}
