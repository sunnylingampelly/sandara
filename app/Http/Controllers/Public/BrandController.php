<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Services\SeoService;
use App\Support\Presenter;
use Inertia\Inertia;
use Inertia\Response;

class BrandController extends Controller
{
    public function __construct(private SeoService $seo) {}

    public function index(): Response
    {
        return Inertia::render('Public/Brands/Index', [
            'seo' => $this->seo->make([
                'title' => 'Our brands',
                'description' => 'The brands SANDARA Aung Co., Limited supplies to wholesale, retail and food-service buyers.',
            ]),
            'brands' => Brand::query()->active()->ordered()
                ->withCount(['products' => fn ($q) => $q->active()])->get()
                ->map(fn ($b) => Presenter::brandCard($b)),
        ]);
    }

    public function show(Brand $brand): Response
    {
        abort_unless($brand->is_active, 404);

        $products = $brand->products()->active()->ordered()
            ->with(['primaryImage', 'category:id,name,slug,icon'])->limit(48)->get();

        return Inertia::render('Public/Brands/Show', [
            'seo' => $this->seo->make([
                'title' => $brand->seo_title ?: $brand->name,
                'description' => $brand->seo_description ?: ($brand->summary ?: $brand->tagline),
                'image' => $brand->cover_url ?: $brand->logo_url,
                'jsonLd' => [
                    array_filter(['@context' => 'https://schema.org', '@type' => $brand->type === 'restaurant' ? 'Restaurant' : 'Brand', 'name' => $brand->name, 'description' => $brand->summary, 'logo' => $brand->logo_url ? url($brand->logo_url) : null]),
                    $this->seo->breadcrumbs([['name' => 'Home', 'url' => '/'], ['name' => 'Brands', 'url' => '/brands'], ['name' => $brand->name, 'url' => '/brands/'.$brand->slug]]),
                ],
            ]),
            'brand' => [
                ...Presenter::brandCard($brand),
                'description' => Presenter::markdown($brand->description),
                'highlights' => array_values(array_filter($brand->highlights ?? [])),
                'website' => $brand->website_url,
                'facebook' => $brand->facebook_url,
                'instagram' => $brand->instagram_url,
            ],
            'products' => $products->map(fn ($p) => Presenter::productCard($p)),
            'otherBrands' => Brand::query()->active()->ordered()->whereKeyNot($brand->id)->get()->map(fn ($b) => Presenter::brandCard($b)),
        ]);
    }
}
