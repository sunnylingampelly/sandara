<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\PressReleaseRequest;
use App\Models\PressRelease;
use App\Support\Field;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;

class PressReleaseController extends ResourceController
{
    protected string $model = PressRelease::class;

    protected string $request = PressReleaseRequest::class;

    protected string $slug = 'press-releases';

    protected string $singular = 'Press release';

    protected string $plural = 'Press releases';

    protected array $searchable = ['title'];

    protected string $mediaDirectory = 'press';

    protected function applySort(Builder $query): Builder
    {
        return $query->orderByRaw('published_at IS NULL DESC')->latest('published_at')->latest('id');
    }

    protected function columns(): array
    {
        return [
            ['key' => 'cover_url', 'label' => '', 'type' => 'image'],
            ['key' => 'title', 'label' => 'Title', 'type' => 'title'],
            ['key' => 'status', 'label' => 'Status', 'type' => 'badge'],
            ['key' => 'published_at', 'label' => 'Published', 'type' => 'date'],
        ];
    }

    protected function filters(): array
    {
        return [['key' => 'status', 'label' => 'Any status', 'options' => [['value' => 'draft', 'label' => 'Draft'], ['value' => 'published', 'label' => 'Published']]]];
    }

    protected function publicUrl(Model $record): ?string
    {
        return $record->status === 'published' ? url('/press-releases/'.$record->slug) : null;
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('title', 'Headline', 'text', ['required' => true]),
            Field::make('slug', 'URL slug', 'slug', ['source' => 'title', 'prefix' => '/press-releases/']),
            Field::make('excerpt', 'Summary', 'textarea', ['maxLength' => 500]),
            Field::make('body', 'Release text', 'markdown', ['rows' => 16]),
            Field::make('cover_path', 'Cover photo', 'image'),
            Field::make('status', 'Status', 'select', ['section' => 'Publishing', 'width' => 'half', 'default' => 'draft', 'required' => true, 'options' => [['value' => 'draft', 'label' => 'Draft (hidden)'], ['value' => 'published', 'label' => 'Published']]]),
            Field::make('published_at', 'Publish date', 'datetime', ['section' => 'Publishing', 'width' => 'half', 'help' => 'Future dates are scheduled.']),
            ...Field::seo(),
        ];
    }

    protected function afterSave(Model $record, FormRequest $request): void
    {
        if (! $record->author_id) {
            $record->forceFill(['author_id' => $request->user()->id])->save();
        }
    }
}
