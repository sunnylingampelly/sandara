<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\PageRequest;
use App\Models\Page;
use App\Support\Field;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;

class PageController extends ResourceController
{
    protected string $model = Page::class;

    protected string $request = PageRequest::class;

    protected string $slug = 'pages';

    protected string $singular = 'Page';

    protected string $plural = 'Pages';

    protected string $description = 'About, legal and brand guideline pages, plus any extra pages you add. Deleting a page also removes its links from the website.';

    protected array $searchable = ['title', 'slug'];

    protected string $mediaDirectory = 'documents';

    protected function applySort(Builder $query): Builder
    {
        return $query->orderBy('title');
    }

    protected function columns(): array
    {
        return [
            ['key' => 'title', 'label' => 'Page', 'type' => 'title'],
            ['key' => 'slug', 'label' => 'Address', 'type' => 'code'],
            ['key' => 'is_published', 'label' => 'Published', 'type' => 'boolean'],
            ['key' => 'updated_at', 'label' => 'Last edited', 'type' => 'date'],
        ];
    }

    protected function publicUrl(Model $record): ?string
    {
        return $record->is_published ? url('/'.$record->slug) : null;
    }

    protected function fields(?Model $record): array
    {
        $system = $record?->isSystem() ?? false;

        return [
            Field::make('title', 'Title', 'text', ['required' => true, 'width' => 'half']),
            Field::make('slug', 'Address', 'slug', ['required' => true, 'width' => 'half', 'source' => 'title', 'prefix' => '/', 'readonly' => $system, 'help' => $system ? 'Fixed: the website menus link to this address.' : 'Lowercase letters, numbers and hyphens.']),
            Field::make('summary', 'Introduction', 'textarea', ['maxLength' => 500]),
            Field::make('body', 'Content', 'markdown', ['rows' => 20]),
            Field::make('attachments', 'Downloads', 'attachments', ['section' => 'Downloads', 'help' => 'PDF or image files visitors can download, such as brand guideline documents.', 'items' => $record ? array_values(array_map(fn ($a) => [...$a, 'url' => $this->media->url($a['path'] ?? null)], $record->attachments ?? [])) : []]),
            Field::make('is_published', 'Published', 'toggle', ['section' => 'Visibility', 'default' => true]),
            ...Field::seo(),
        ];
    }

    protected function afterSave(Model $record, FormRequest $request): void
    {
        /** @var Page $record */
        if (! $request->boolean('attachments_sync')) {
            return;
        }

        $current = collect($record->attachments ?? [])->keyBy('path');
        $kept = collect($request->input('attachments_existing', []))
            ->filter(fn ($a) => $current->has($a['path']))
            ->map(fn ($a) => ['path' => $a['path'], 'label' => $a['label'] ?: basename($a['path'])])
            ->values();

        foreach ($current->keys()->diff($kept->pluck('path')) as $removed) {
            $this->deleteAfterCommit($removed);
        }
        foreach ((array) $request->file('attachments_new', []) as $file) {
            $kept->push([
                'path' => $this->media->store($file, 'documents'),
                'label' => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
            ]);
        }

        $record->forceFill(['attachments' => $kept->all()])->save();
    }
}
