<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Services\SeoService;
use App\Support\Presenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(private SeoService $seo) {}

    public function index(Request $request): Response
    {
        return $this->listing($request, null);
    }

    public function category(Request $request, Category $category): Response
    {
        abort_unless($category->is_active, 404);

        return $this->listing($request, $category);
    }

    public function show(Product $product): Response
    {
        abort_unless($product->is_active, 404);
        $product->load(['images', 'category', 'brand', 'primaryImage']);

        // Count views without touching updated_at.
        DB::table('products')->where('id', $product->id)->increment('view_count');

        $related = Product::query()->active()
            ->where('category_id', $product->category_id)->whereKeyNot($product->id)
            ->with(['primaryImage', 'category:id,name,slug,icon'])->ordered()->limit(8)->get();

        $detail = Presenter::productDetail($product);
        $description = $product->seo_description ?: ($product->summary ?: Str::limit(strip_tags((string) $detail['description']), 160))
            ?: "Enquire about {$product->name} from SANDARA Aung Co., Limited. Request grades, packaging, availability and a quotation.";

        $crumbs = [
            ['name' => 'Home', 'url' => '/'],
            ['name' => 'Products', 'url' => '/products'],
            ['name' => $product->category->name, 'url' => '/products/category/'.$product->category->slug],
            ['name' => $product->name, 'url' => '/products/'.$product->slug],
        ];

        return Inertia::render('Public/Products/Show', [
            'seo' => $this->seo->make([
                'title' => $product->seo_title ?: $product->name.' supplier',
                'description' => $description,
                'image' => $detail['image'],
                'type' => 'product',
                'jsonLd' => [
                    array_filter([
                        '@context' => 'https://schema.org',
                        '@type' => 'Product',
                        'name' => $product->name,
                        'description' => $description,
                        'image' => array_values(array_map(fn ($i) => url($i['url']), $detail['images']->all())) ?: null,
                        'category' => $product->category->name,
                        'brand' => ['@type' => 'Brand', 'name' => $product->brand?->name ?? 'SANDARA Aung Co., Limited'],
                        'countryOfOrigin' => $product->origin,
                        'sku' => $product->sku,
                    ]),
                    $this->seo->breadcrumbs($crumbs),
                ],
            ]),
            'product' => $detail,
            'related' => $related->map(fn ($p) => Presenter::productCard($p)),
        ]);
    }

    private function listing(Request $request, ?Category $category): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:190'],
            'brand' => ['nullable', 'string', 'max:190'],
            'sort' => ['nullable', 'in:featured,name,newest'],
        ]);
        $categorySlug = $category?->slug ?? ($filters['category'] ?? null);

        $products = Product::query()->active()
            ->with(['primaryImage', 'category:id,name,slug,icon', 'brand:id,name,slug'])
            ->search($filters['q'] ?? null)
            ->when($categorySlug, fn ($q, $slug) => $q->whereHas('category', fn ($c) => $c->where('slug', $slug)))
            ->when($filters['brand'] ?? null, fn ($q, $slug) => $q->whereHas('brand', fn ($b) => $b->where('slug', $slug)))
            ->when(($filters['sort'] ?? 'featured') === 'name', fn ($q) => $q->orderBy('name'))
            ->when(($filters['sort'] ?? null) === 'newest', fn ($q) => $q->latest('id'))
            ->when(! in_array($filters['sort'] ?? 'featured', ['name', 'newest'], true), fn ($q) => $q->orderByDesc('is_featured')->ordered())
            ->paginate(24)
            ->withQueryString()
            ->through(fn ($p) => Presenter::productCard($p));

        $title = $category ? $category->name : 'Products';
        $crumbs = [['name' => 'Home', 'url' => '/'], ['name' => 'Products', 'url' => '/products']];
        if ($category) {
            $crumbs[] = ['name' => $category->name, 'url' => '/products/category/'.$category->slug];
        }

        return Inertia::render('Public/Products/Index', [
            'seo' => $this->seo->make([
                'title' => $category ? ($category->seo_title ?: $category->name.' exporter') : 'Agricultural products, seafood and processed foods',
                'description' => $category?->seo_description ?: ($category?->summary ?: 'Browse SANDARA Aung Co., Limited export, import, frozen, dried fish and processed food products. Send an enquiry for pricing, packaging and availability.'),
                'canonical' => $category ? url('/products/category/'.$category->slug) : url('/products'),
                // Keep thin, parameterised search results out of the index; category pages stay indexable.
                'noindex' => filled($filters['q'] ?? null) || filled($filters['brand'] ?? null),
                'jsonLd' => [$this->seo->breadcrumbs($crumbs)],
            ]),
            'title' => $title,
            'intro' => $category?->summary ?? 'Grains, spices, nuts, seafood and packaged foods, supplied in bulk. Select a product for details or request a quotation.',
            'activeCategory' => $categorySlug,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'brand' => $filters['brand'] ?? '',
                'sort' => $filters['sort'] ?? 'featured',
            ],
            'products' => $products,
            'categories' => Category::query()->active()->ordered()
                ->withCount(['products' => fn ($q) => $q->active()])->get()
                ->map(fn ($c) => Presenter::category($c)),
            'brands' => Brand::query()->active()->ordered()->whereHas('products', fn ($q) => $q->active())->get(['id', 'name', 'slug']),
        ]);
    }
}
