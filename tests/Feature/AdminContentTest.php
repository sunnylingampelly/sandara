<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Category;
use App\Models\Page;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->actingAs($this->user(Role::Editor));
    }

    public function test_product_list_and_form_render_from_the_schema(): void
    {
        Product::factory()->count(3)->create();

        $this->get('/admin/products')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Resources/Index')->where('records.total', 3)->has('columns')->has('filters', 3));

        $this->get('/admin/products/create')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Resources/Form')->where('record', null)
            ->where('fields', fn ($fields) => collect($fields)->pluck('name')->contains('images')));
    }

    public function test_editor_creates_a_product_with_photos_and_specifications(): void
    {
        $category = Category::factory()->create();

        $this->post('/admin/products', [
            'name' => 'Black Sesame Seeds',
            'category_id' => $category->id,
            'summary' => 'Machine-cleaned black sesame.',
            'origin' => 'Vietnam',
            'is_active' => '1',
            'is_featured' => '0',
            'specifications' => [['label' => 'Purity', 'value' => '99%'], ['label' => '', 'value' => '']],
            'images_sync' => '1',
            'images_new' => [UploadedFile::fake()->image('a.jpg', 800, 600), UploadedFile::fake()->image('b.png', 800, 600)],
        ])->assertRedirect()->assertSessionHas('success');

        $product = Product::query()->where('name', 'Black Sesame Seeds')->firstOrFail();
        $this->assertSame('black-sesame-seeds', $product->slug);
        $this->assertSame([['label' => 'Purity', 'value' => '99%']], $product->specifications);
        $this->assertCount(2, $product->images);
        Storage::disk('public')->assertExists($product->images->pluck('path')->all());
    }

    public function test_removing_a_photo_deletes_the_file_and_reorders_the_rest(): void
    {
        $product = Product::factory()->create();
        $paths = [];
        foreach (['one', 'two', 'three'] as $i => $name) {
            $paths[] = $path = UploadedFile::fake()->image("{$name}.jpg")->store('media/products', 'public');
            $product->images()->create(['path' => $path, 'sort_order' => $i]);
        }
        [$first, $second, $third] = $product->images()->get()->all();

        $this->post("/admin/products/{$product->id}", [
            '_method' => 'PUT',
            'name' => $product->name,
            'category_id' => $product->category_id,
            'images_sync' => '1',
            'images_existing' => [['id' => $third->id, 'alt' => 'Packed bags'], ['id' => $first->id, 'alt' => '']],
        ])->assertSessionHasNoErrors();

        $images = $product->images()->get();
        $this->assertSame([$third->id, $first->id], $images->pluck('id')->all());
        $this->assertSame('Packed bags', $images->first()->alt);
        Storage::disk('public')->assertMissing($paths[1]);
        Storage::disk('public')->assertExists([$paths[0], $paths[2]]);
    }

    public function test_slugs_stay_unique_and_validation_errors_are_reported(): void
    {
        $category = Category::factory()->create();
        Product::factory()->create(['name' => 'Garlic', 'category_id' => $category->id]);

        $this->post('/admin/products', ['name' => 'Garlic', 'category_id' => $category->id])->assertRedirect();
        $this->assertDatabaseHas('products', ['slug' => 'garlic-2']);

        $this->post('/admin/products', ['name' => '', 'category_id' => 999])->assertSessionHasErrors(['name', 'category_id']);
    }

    public function test_products_are_soft_deleted(): void
    {
        $product = Product::factory()->create();

        $this->delete("/admin/products/{$product->id}")->assertRedirect('/admin/products');
        $this->assertSoftDeleted($product);
    }

    public function test_categories_with_products_cannot_be_deleted(): void
    {
        $product = Product::factory()->create();

        $this->delete("/admin/categories/{$product->category_id}")->assertSessionHas('error');
        $this->assertModelExists($product->category);
    }

    public function test_system_pages_keep_their_address_but_can_be_deleted(): void
    {
        $page = Page::query()->create(['slug' => 'about', 'title' => 'About', 'body' => 'Hello']);
        Page::query()->create(['slug' => 'privacy-policy', 'title' => 'Privacy', 'body' => 'Text']);

        $this->put("/admin/pages/{$page->id}", ['title' => 'About us', 'slug' => 'about-us'])->assertSessionHasErrors('slug');
        $this->put("/admin/pages/{$page->id}", ['title' => 'About us', 'slug' => 'about', 'body' => '## Story', 'is_published' => true])->assertSessionHasNoErrors();
        $this->assertSame('About us', $page->fresh()->title);

        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('site.nav.hidden', fn ($h) => ! collect($h)->contains('/about')));

        $this->delete("/admin/pages/{$page->id}")->assertRedirect('/admin/pages');
        $this->assertModelMissing($page);

        // The deleted page's address is gone and the menus stop linking to it.
        $this->get('/about')->assertNotFound();
        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('site.nav.hidden', fn ($h) => collect($h)->contains('/about')
            && collect($h)->contains('/cookie-policy')
            && ! collect($h)->contains('/privacy-policy')));
        $this->get('/sitemap.xml')->assertDontSee('/about</loc>', false)->assertSee('/privacy-policy</loc>', false);
    }

    public function test_deleting_a_page_removes_its_downloads(): void
    {
        Storage::disk('public')->put('media/documents/terms.pdf', 'pdf');
        $page = Page::query()->create(['slug' => 'shipping-terms', 'title' => 'Shipping terms', 'attachments' => [['path' => 'media/documents/terms.pdf', 'label' => 'Terms']]]);

        $this->delete("/admin/pages/{$page->id}")->assertRedirect('/admin/pages');

        Storage::disk('public')->assertMissing('media/documents/terms.pdf');
    }

    public function test_custom_pages_get_a_public_address(): void
    {
        $this->post('/admin/pages', ['title' => 'Shipping terms', 'slug' => 'shipping-terms', 'body' => 'FOB and CIF.', 'is_published' => true])
            ->assertSessionHasNoErrors();

        $this->get('/shipping-terms')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Public/Legal')->where('page.title', 'Shipping terms'));
        $this->get('/sitemap.xml')->assertSee('/shipping-terms</loc>', false);

        Page::query()->where('slug', 'shipping-terms')->update(['is_published' => false]);
        $this->get('/shipping-terms')->assertNotFound();
    }

    public function test_custom_pages_cannot_take_addresses_the_site_uses(): void
    {
        $this->post('/admin/pages', ['title' => 'Products', 'slug' => 'products'])->assertSessionHasErrors('slug');
        $this->post('/admin/pages', ['title' => 'Bad', 'slug' => 'Bad_Slug'])->assertSessionHasErrors('slug');
        $this->assertDatabaseCount('pages', 0);
    }

    public function test_markdown_is_rendered_safely_on_the_public_site(): void
    {
        Page::query()->create(['slug' => 'privacy-policy', 'title' => 'Privacy', 'body' => "## Heading\n\n<script>alert(1)</script>\n\n[x](javascript:alert(1))"]);

        $this->get('/privacy-policy')->assertInertia(fn (Assert $page) => $page
            ->where('page.body', fn ($html) => str_contains($html, '<h2>Heading</h2>')
                && ! str_contains($html, '<script>')
                && ! str_contains($html, 'javascript:')));
    }
}
