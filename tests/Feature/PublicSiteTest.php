<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Product;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PublicSiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        Brand::factory()->create(['name' => 'Harvest Select', 'slug' => 'harvest-select']);
    }

    public static function pages(): array
    {
        return [
            ['/', 'Public/Home'], ['/products', 'Public/Products/Index'], ['/products/category/seafood', 'Public/Products/Index'],
            ['/products/black-pepper', 'Public/Products/Show'], ['/brands', 'Public/Brands/Index'], ['/brands/harvest-select', 'Public/Brands/Show'],
            ['/about', 'Public/About'], ['/team', 'Public/Team'], ['/certificates', 'Public/Certificates'], ['/achievements', 'Public/Achievements'],
            ['/global-presence', 'Public/GlobalPresence'], ['/gallery', 'Public/Gallery'], ['/brand-guidelines', 'Public/BrandGuidelines'],
            ['/press-releases', 'Public/Press/Index'], ['/contact', 'Public/Contact'],
            ['/quote', 'Public/Quote'], ['/search?q=ginger', 'Public/Search'], ['/search', 'Public/Search'], ['/more', 'Public/More'],
            ['/privacy-policy', 'Public/Legal'], ['/terms-and-conditions', 'Public/Legal'], ['/cookie-policy', 'Public/Legal'],
        ];
    }

    #[DataProvider('pages')]
    public function test_public_pages_render_with_seo_and_site_data(string $url, string $component): void
    {
        $this->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component($component)
            ->has('seo.title')
            ->has('seo.canonical')
            ->has('site.nav.categories'));
    }

    public function test_product_page_exposes_details_and_structured_data(): void
    {
        Product::query()->where('slug', 'cashew-kernels')->update(['grades' => 'W240, W320']);

        $this->get('/products/cashew-kernels')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('product.name', 'Cashew Kernels')
            ->where('product.grades', 'W240, W320')
            ->where('seo.jsonLd.0.@type', 'Product')
            ->where('seo.jsonLd.1.@type', 'BreadcrumbList'));

        $this->assertSame(1, Product::query()->where('slug', 'cashew-kernels')->value('view_count'));
    }

    public function test_quote_page_lists_every_active_product_by_category(): void
    {
        Product::query()->where('slug', 'black-pepper')->update(['is_active' => false]);

        $this->get('/quote')->assertInertia(fn (Assert $page) => $page
            ->component('Public/Quote')
            ->has('productGroups', 6)
            ->where('productGroups.1.label', 'Spices and food ingredients')
            ->where('productGroups', fn ($groups) => collect($groups)->sum(fn ($g) => count($g['options'])) === 30
                && ! collect($groups)->flatMap(fn ($g) => $g['options'])->pluck('name')->contains('Black Pepper')));
    }

    public function test_hidden_products_and_unknown_pages_return_404(): void
    {
        Product::query()->where('slug', 'fried-garlic')->update(['is_active' => false]);

        $this->get('/products/fried-garlic')->assertNotFound()->assertInertia(fn (Assert $page) => $page->component('Error')->where('status', 404));
        $this->get('/this-page-does-not-exist')->assertNotFound();
    }

    public function test_category_filter_and_search_narrow_the_catalogue(): void
    {
        $this->get('/products/category/spices-and-herbs')->assertInertia(fn (Assert $page) => $page
            ->where('activeCategory', 'spices-and-herbs')
            ->where('products.total', 7));

        $this->get('/products?q=sesame')->assertInertia(fn (Assert $page) => $page
            ->where('products.total', 2) // white and black sesame seeds
            ->where('seo.noindex', true));
    }

    public function test_search_suggestions_endpoint_returns_json(): void
    {
        $this->getJson('/api/products/suggest?q=gin')->assertOk()->assertJsonPath('data.0.name', fn ($name) => str_contains(strtolower($name), 'gin'));
        $this->getJson('/api/products/suggest?q=g')->assertOk()->assertExactJson(['data' => []]);
    }

    public function test_sections_without_content_are_hidden_from_the_menus(): void
    {
        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('site.nav.hidden', ['/gallery', '/team', '/certificates', '/achievements', '/global-presence', '/press-releases']));

        // The empty pages still load, with an empty state, for anyone who follows an old link.
        $this->get('/team')->assertOk();
    }

    public function test_sitemap_lists_products_and_robots_blocks_non_production(): void
    {
        $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('/products/black-pepper', false)->assertSee('/brands/harvest-select', false);

        $this->get('/robots.txt')->assertOk()->assertSee('Disallow: /');
    }

    public function test_whatsapp_is_hidden_until_a_number_is_configured(): void
    {
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.whatsapp', null));
    }
}
