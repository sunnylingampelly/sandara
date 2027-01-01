<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\PressRelease;
use App\Models\Product;
use App\Services\SeoService;
use App\Support\Presenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function index(Request $request, SeoService $seo): Response
    {
        $q = trim((string) ($request->validate(['q' => ['nullable', 'string', 'max:100']])['q'] ?? ''));
        $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q).'%';

        return Inertia::render('Public/Search', [
            'seo' => $seo->make(['title' => $q ? "Search results for “{$q}”" : 'Search', 'noindex' => true]),
            'q' => $q,
            'products' => $q === '' ? [] : Product::query()->active()->search($q)
                ->with(['primaryImage', 'category:id,name,slug,icon'])->orderBy('name')->limit(40)->get()
                ->map(fn ($p) => Presenter::productCard($p)),
            'categories' => $q === '' ? [] : Category::query()->active()->where('name', 'like', $like)->ordered()->get()->map(fn ($c) => Presenter::category($c)),
            'brands' => $q === '' ? [] : Brand::query()->active()->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('summary', 'like', $like))->ordered()->get()->map(fn ($b) => Presenter::brandCard($b)),
            'press' => $q === '' ? [] : PressRelease::query()->published()->where('title', 'like', $like)->latest('published_at')->limit(10)->get()->map(fn ($p) => Presenter::pressCard($p)),
            'popular' => Product::query()->active()->where('is_featured', true)->ordered()->limit(8)->pluck('name'),
        ]);
    }

    /** Lightweight JSON suggestions for the search sheet and the enquiry product picker. */
    public function suggest(Request $request): JsonResponse
    {
        $q = trim((string) ($request->validate(['q' => ['nullable', 'string', 'max:100']])['q'] ?? ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['data' => []]);
        }

        $products = Product::query()->active()->search($q)->with('category:id,name')
            ->orderByRaw('CASE WHEN name LIKE ? THEN 0 ELSE 1 END', [$q.'%'])->orderBy('name')
            ->limit(8)->get(['id', 'name', 'slug', 'category_id']);

        return response()->json([
            'data' => $products->map(fn ($p) => ['id' => $p->id, 'name' => $p->name, 'slug' => $p->slug, 'category' => $p->category?->name]),
        ]);
    }
}
