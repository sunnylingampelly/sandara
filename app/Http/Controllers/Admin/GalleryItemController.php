<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\GalleryItemRequest;
use App\Models\GalleryItem;
use App\Support\Field;
use Illuminate\Database\Eloquent\Model;

class GalleryItemController extends ResourceController
{
    protected string $model = GalleryItem::class;

    protected string $request = GalleryItemRequest::class;

    protected string $slug = 'gallery';

    protected string $singular = 'Photo';

    protected string $plural = 'Gallery';

    protected string $description = 'Only upload authentic photographs of SANDARA Aung Co., Limited products, facilities and people.';

    protected array $searchable = ['title', 'caption'];

    protected string $mediaDirectory = 'gallery';

    protected function columns(): array
    {
        return [
            ['key' => 'image_url', 'label' => '', 'type' => 'image'],
            ['key' => 'title', 'label' => 'Title', 'type' => 'title'],
            ['key' => 'category', 'label' => 'Category', 'type' => 'badge'],
            ['key' => 'sort_order', 'label' => 'Order', 'type' => 'number'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
        ];
    }

    protected function filters(): array
    {
        return [['key' => 'category', 'label' => 'All categories', 'options' => self::options(GalleryItem::CATEGORIES)]];
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('image_path', 'Photo', 'image', ['required' => ! $record]),
            Field::make('title', 'Title', 'text', ['required' => true, 'width' => 'half']),
            Field::make('category', 'Category', 'select', ['required' => true, 'width' => 'half', 'default' => 'products', 'options' => self::options(GalleryItem::CATEGORIES)]),
            Field::make('caption', 'Caption', 'textarea', ['maxLength' => 500]),
            Field::make('taken_on', 'Date taken', 'date', ['width' => 'half']),
            ...Field::visibility(),
        ];
    }
}
