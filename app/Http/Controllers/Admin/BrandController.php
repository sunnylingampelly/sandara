<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\BrandRequest;
use App\Models\Brand;
use App\Support\Field;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class BrandController extends ResourceController
{
    protected string $model = Brand::class;

    protected string $request = BrandRequest::class;

    protected string $slug = 'brands';

    protected string $singular = 'Brand';

    protected string $plural = 'Brands';

    protected string $description = 'Trading, food, spice and restaurant brands.';

    protected string $mediaDirectory = 'brands';

    protected function baseQuery(): Builder
    {
        return Brand::query()->withCount('products');
    }

    protected function columns(): array
    {
        return [
            ['key' => 'logo_url', 'label' => '', 'type' => 'image'],
            ['key' => 'name', 'label' => 'Brand', 'type' => 'title'],
            ['key' => 'type_label', 'label' => 'Type', 'type' => 'badge'],
            ['key' => 'products_count', 'label' => 'Products', 'type' => 'number'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
        ];
    }

    protected function publicUrl(Model $record): ?string
    {
        return $record->is_active ? url('/brands/'.$record->slug) : null;
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('name', 'Brand name', 'text', ['required' => true, 'width' => 'half']),
            Field::make('slug', 'URL slug', 'slug', ['width' => 'half', 'source' => 'name', 'prefix' => '/brands/']),
            Field::make('type', 'Brand type', 'select', ['required' => true, 'width' => 'half', 'default' => 'trading', 'options' => self::options(Brand::TYPES)]),
            Field::make('founded_year', 'Year founded', 'number', ['width' => 'half']),
            Field::make('tagline', 'Tagline', 'text'),
            Field::make('summary', 'Summary', 'textarea', ['maxLength' => 500]),
            Field::make('description', 'About the brand', 'markdown'),
            Field::make('highlights', 'Highlights', 'list', ['help' => 'Short points such as "Halal certified" or "Available on Foodpanda".']),
            Field::make('logo_path', 'Logo', 'image', ['section' => 'Images', 'width' => 'half']),
            Field::make('cover_path', 'Cover photo', 'image', ['section' => 'Images', 'width' => 'half']),
            Field::make('website_url', 'Website', 'url', ['section' => 'Links']),
            Field::make('facebook_url', 'Facebook page', 'url', ['section' => 'Links', 'width' => 'half']),
            Field::make('instagram_url', 'Instagram', 'url', ['section' => 'Links', 'width' => 'half']),
            ...Field::visibility(),
            ...Field::seo(),
        ];
    }
}
