<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\CategoryRequest;
use App\Models\Category;
use App\Support\Field;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;

class CategoryController extends ResourceController
{
    protected string $model = Category::class;

    protected string $request = CategoryRequest::class;

    protected string $slug = 'categories';

    protected string $singular = 'Category';

    protected string $plural = 'Product categories';

    protected string $description = 'Groups used to organise the product catalogue.';

    protected string $mediaDirectory = 'categories';

    protected function baseQuery(): Builder
    {
        return Category::query()->withCount('products');
    }

    protected function columns(): array
    {
        return [
            ['key' => 'image_url', 'label' => '', 'type' => 'image'],
            ['key' => 'name', 'label' => 'Category', 'type' => 'title'],
            ['key' => 'products_count', 'label' => 'Products', 'type' => 'number'],
            ['key' => 'sort_order', 'label' => 'Order', 'type' => 'number'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
        ];
    }

    protected function publicUrl(Model $record): ?string
    {
        return $record->is_active ? url('/products/category/'.$record->slug) : null;
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('name', 'Name', 'text', ['required' => true, 'width' => 'half']),
            Field::make('slug', 'URL slug', 'slug', ['width' => 'half', 'source' => 'name', 'prefix' => '/products/category/']),
            Field::make('summary', 'Summary', 'textarea', ['maxLength' => 500]),
            Field::make('description', 'Description', 'markdown'),
            Field::make('icon', 'Icon', 'select', ['width' => 'half', 'placeholder' => 'Default', 'options' => self::options([
                'wheat' => 'Grains & seeds', 'leaf' => 'Spices & herbs', 'snowflake' => 'Frozen', 'fish' => 'Fish & seafood',
                'package' => 'Processed & packed', 'ship' => 'Import / export', 'sprout' => 'Fresh produce', 'nut' => 'Nuts & areca',
            ])]),
            Field::make('image_path', 'Image', 'image', ['width' => 'half']),
            ...Field::visibility(),
            ...Field::seo(),
        ];
    }

    public function destroy(int|string $id): RedirectResponse
    {
        $category = Category::query()->withCount('products')->findOrFail($id);
        if ($category->products_count > 0) {
            return back()->with('error', "Move or delete the {$category->products_count} products in this category first.");
        }

        return parent::destroy($id);
    }
}
