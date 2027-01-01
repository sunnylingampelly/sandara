<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\ProductRequest;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Support\Field;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;

class ProductController extends ResourceController
{
    protected string $model = Product::class;

    protected string $request = ProductRequest::class;

    protected string $slug = 'products';

    protected string $singular = 'Product';

    protected string $plural = 'Products';

    protected string $description = 'Everything buyers can browse and enquire about.';

    protected array $searchable = ['products.name', 'products.sku', 'products.origin'];

    protected string $mediaDirectory = 'products';

    protected function baseQuery(): Builder
    {
        return Product::query()->with(['category:id,name', 'brand:id,name', 'primaryImage']);
    }

    protected function columns(): array
    {
        return [
            ['key' => 'image', 'label' => '', 'type' => 'image'],
            ['key' => 'name', 'label' => 'Product', 'type' => 'title'],
            ['key' => 'category.name', 'label' => 'Category'],
            ['key' => 'brand.name', 'label' => 'Brand'],
            ['key' => 'is_featured', 'label' => 'Featured', 'type' => 'boolean'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
            ['key' => 'view_count', 'label' => 'Views', 'type' => 'number'],
        ];
    }

    protected function row(Model $record): array
    {
        return [...parent::row($record), 'image' => $record->primaryImage?->url];
    }

    protected function filters(): array
    {
        return [
            ['key' => 'category_id', 'label' => 'All categories', 'options' => self::options(Category::query()->ordered()->get(['id', 'name']))],
            ['key' => 'brand_id', 'label' => 'All brands', 'options' => self::options(Brand::query()->ordered()->get(['id', 'name']))],
            ['key' => 'is_active', 'label' => 'Any visibility', 'options' => [['value' => 1, 'label' => 'Visible'], ['value' => 0, 'label' => 'Hidden']]],
        ];
    }

    protected function publicUrl(Model $record): ?string
    {
        return $record->is_active ? url('/products/'.$record->slug) : null;
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('name', 'Product name', 'text', ['required' => true, 'section' => 'Basics', 'width' => 'half']),
            Field::make('slug', 'URL slug', 'slug', ['section' => 'Basics', 'width' => 'half', 'source' => 'name', 'prefix' => '/products/', 'help' => 'Leave empty to generate from the name.']),
            Field::make('category_id', 'Category', 'select', ['required' => true, 'section' => 'Basics', 'width' => 'half', 'options' => self::options(Category::query()->ordered()->get(['id', 'name']))]),
            Field::make('brand_id', 'Brand', 'select', ['section' => 'Basics', 'width' => 'half', 'placeholder' => 'No brand', 'options' => self::options(Brand::query()->ordered()->get(['id', 'name']))]),
            Field::make('summary', 'Short summary', 'textarea', ['section' => 'Basics', 'maxLength' => 500, 'help' => 'One or two sentences shown on product cards and in search results.']),
            Field::make('description', 'Full description', 'markdown', ['section' => 'Basics', 'help' => 'Supports simple formatting: **bold**, lists with "- ", and headings with "## ".']),
            Field::make('images', 'Product photos', 'gallery', ['section' => 'Photos', 'help' => 'Upload authentic product photos (JPG, PNG or WebP, up to 5 MB each). The first photo is used on product cards.', 'items' => $record ? $record->images()->get()->map(fn ($i) => ['id' => $i->id, 'url' => $i->url, 'alt' => $i->alt])->values() : []]),
            Field::make('origin', 'Origin', 'text', ['section' => 'Trade details', 'width' => 'half', 'placeholder' => 'Country or region of origin']),
            Field::make('packaging', 'Packaging', 'text', ['section' => 'Trade details', 'width' => 'half', 'placeholder' => 'e.g. 25 kg PP bags']),
            Field::make('grades', 'Grades available', 'text', ['section' => 'Trade details', 'width' => 'half']),
            Field::make('min_order_quantity', 'Minimum order', 'text', ['section' => 'Trade details', 'width' => 'half', 'placeholder' => 'e.g. 1 × 20ft container']),
            Field::make('supply_capacity', 'Supply capacity', 'text', ['section' => 'Trade details', 'width' => 'half', 'placeholder' => 'e.g. 500 MT per month']),
            Field::make('hs_code', 'HS code', 'text', ['section' => 'Trade details', 'width' => 'half']),
            Field::make('sku', 'Internal code (SKU)', 'text', ['section' => 'Trade details', 'width' => 'half']),
            Field::make('specifications', 'Other specifications', 'keyvalue', ['section' => 'Trade details', 'help' => 'For example Moisture → 12% max, Shelf life → 12 months.']),
            Field::make('is_featured', 'Feature on home page', 'toggle', ['section' => 'Visibility', 'width' => 'half']),
            ...Field::visibility(),
            ...Field::seo(),
        ];
    }

    protected function afterSave(Model $record, FormRequest $request): void
    {
        /** @var Product $record */
        if (! $request->boolean('images_sync')) {
            return;
        }

        $keep = collect($request->input('images_existing', []))->values();
        $keepIds = $keep->pluck('id')->map(fn ($id) => (int) $id)->all();

        foreach ($record->images()->whereNotIn('id', $keepIds)->get() as $image) {
            $this->deleteAfterCommit($image->path);
            $image->delete();
        }
        foreach ($keep as $position => $item) {
            $record->images()->whereKey((int) $item['id'])->update(['sort_order' => $position, 'alt' => $item['alt'] ?? null]);
        }
        $offset = count($keepIds);
        foreach ((array) $request->file('images_new', []) as $i => $file) {
            $record->images()->create([
                'path' => $this->media->store($file, 'products'),
                'alt' => $record->name,
                'sort_order' => $offset + $i,
            ]);
        }
    }
}
