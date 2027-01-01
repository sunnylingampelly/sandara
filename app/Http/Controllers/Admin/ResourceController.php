<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\MediaService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Base controller for schema-driven admin CRUD screens.
 *
 * Each concrete controller declares its model, Form Request, list columns and form
 * fields; the shared React pages Admin/Resources/Index and Admin/Resources/Form render
 * them. Authorization always goes through the model's policy.
 *
 * Field types: text, email, url, slug, textarea, markdown, number, select, toggle,
 * date, datetime, image, file, password, list, keyvalue, gallery, attachments.
 */
abstract class ResourceController extends Controller
{
    /** @var class-string<Model> */
    protected string $model;

    /** @var class-string<FormRequest> */
    protected string $request;

    /** URL segment under /admin, e.g. "products". */
    protected string $slug;

    protected string $singular;

    protected string $plural;

    protected string $description = '';

    /** @var list<string> */
    protected array $searchable = ['name'];

    protected string $mediaDirectory = 'uploads';

    protected int $perPage = 25;

    /** Paths to remove from storage once the database transaction has committed. */
    private array $pendingDeletes = [];

    public function __construct(protected MediaService $media) {}

    /** @return list<array<string, mixed>> */
    abstract protected function fields(?Model $record): array;

    /** @return list<array{key: string, label: string, type?: string}> */
    abstract protected function columns(): array;

    /** @return list<array{key: string, label: string, options: array<int, array{value: mixed, label: string}>}> */
    protected function filters(): array
    {
        return [];
    }

    protected function baseQuery(): Builder
    {
        return $this->model::query();
    }

    protected function applySort(Builder $query): Builder
    {
        $model = new $this->model;
        if (in_array('sort_order', $model->getFillable(), true)) {
            return $query->orderBy($model->getTable().'.sort_order')->orderByDesc($model->getTable().'.id');
        }

        return $query->latest($model->getTable().'.id');
    }

    /** @return array<string, mixed> */
    protected function row(Model $record): array
    {
        $row = [];
        foreach ($this->columns() as $column) {
            $value = data_get($record, $column['key']);
            $row[$column['key']] = $value instanceof \BackedEnum ? $value->value : $value;
        }

        return $row;
    }

    protected function publicUrl(Model $record): ?string
    {
        return null;
    }

    protected function afterSave(Model $record, FormRequest $request): void {}

    protected function title(Model $record): string
    {
        return (string) ($record->name ?? $record->title ?? $this->singular.' #'.$record->getKey());
    }

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', $this->model);

        $filters = $this->filters();
        $query = $this->baseQuery();

        if ($search = trim((string) $request->query('search'))) {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search).'%';
            $query->where(function (Builder $q) use ($like) {
                foreach ($this->searchable as $column) {
                    $q->orWhere($column, 'like', $like);
                }
            });
        }
        foreach ($filters as $filter) {
            $value = $request->query($filter['key']);
            if ($value !== null && $value !== '') {
                $query->where($filter['key'], $value);
            }
        }

        $records = $this->applySort($query)
            ->paginate($this->perPage)
            ->withQueryString()
            ->through(fn (Model $m) => [
                'id' => $m->getKey(),
                ...$this->row($m),
                'can' => ['update' => Gate::allows('update', $m), 'delete' => Gate::allows('delete', $m)],
                'publicUrl' => $this->publicUrl($m),
            ]);

        return Inertia::render('Admin/Resources/Index', [
            'resource' => $this->meta(),
            'columns' => $this->columns(),
            'filters' => $filters,
            'query' => $request->only(['search', ...array_column($filters, 'key')]),
            'records' => $records,
            'canCreate' => Gate::allows('create', $this->model),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', $this->model);

        return $this->form(null);
    }

    public function store(): RedirectResponse
    {
        $this->authorize('create', $this->model);
        /** @var FormRequest $request */
        $request = app($this->request);
        $record = new $this->model;

        $this->persist($record, $request);

        return redirect("/admin/{$this->slug}/{$record->getKey()}/edit")
            ->with('success', "{$this->singular} created.");
    }

    public function edit(int|string $id): Response
    {
        $record = $this->find($id);
        $this->authorize('update', $record);

        return $this->form($record);
    }

    public function update(int|string $id): RedirectResponse
    {
        $record = $this->find($id);
        $this->authorize('update', $record);
        /** @var FormRequest $request */
        $request = app($this->request);

        $this->persist($record, $request);

        return back()->with('success', "{$this->singular} saved.");
    }

    public function destroy(int|string $id): RedirectResponse
    {
        $record = $this->find($id);
        $this->authorize('delete', $record);

        $softDeletes = method_exists($record, 'trashed');
        $paths = [];
        if (! $softDeletes) {
            foreach ($this->fields($record) as $field) {
                if (in_array($field['type'], ['image', 'file'], true)) {
                    $paths[] = $record->{$field['name']};
                } elseif ($field['type'] === 'attachments') {
                    array_push($paths, ...array_column((array) ($record->{$field['name']} ?? []), 'path'));
                }
            }
        }

        DB::transaction(fn () => $record->delete());
        array_map(fn ($p) => $this->media->delete($p), array_filter($paths));
        cache()->forget('site-nav');
        cache()->forget('sitemap.xml');

        return redirect("/admin/{$this->slug}")->with('success', "{$this->singular} deleted.");
    }

    protected function find(int|string $id): Model
    {
        return $this->model::query()->findOrFail($id);
    }

    protected function form(?Model $record): Response
    {
        $fields = $this->fields($record);

        return Inertia::render('Admin/Resources/Form', [
            'resource' => $this->meta(),
            'record' => $record ? [
                'id' => $record->getKey(),
                'title' => $this->title($record),
                'publicUrl' => $this->publicUrl($record),
                'canDelete' => Gate::allows('delete', $record),
                'updatedAt' => $record->updated_at?->toDayDateTimeString(),
            ] : null,
            'fields' => $fields,
            'values' => $this->values($record, $fields),
        ]);
    }

    /**
     * @param  list<array<string, mixed>>  $fields
     * @return array<string, mixed>
     */
    protected function values(?Model $record, array $fields): array
    {
        $values = [];
        foreach ($fields as $field) {
            $name = $field['name'];
            if (in_array($field['type'], ['gallery', 'attachments'], true)) {
                continue; // Items are supplied in the field definition.
            }
            $value = $record?->getAttribute($name) ?? ($field['default'] ?? null);
            $values[$name] = match ($field['type']) {
                'image', 'file' => ['path' => $value, 'url' => $this->media->url($value)],
                'password' => '',
                'toggle' => (bool) $value,
                'list', 'keyvalue' => array_values($value ?? []),
                'date' => $value instanceof \DateTimeInterface ? $value->format('Y-m-d') : $value,
                'datetime' => $value instanceof \DateTimeInterface ? $value->format('Y-m-d\TH:i') : $value,
                default => $value instanceof \BackedEnum ? $value->value : $value,
            };
        }

        return $values;
    }

    protected function persist(Model $record, FormRequest $request): void
    {
        $data = $request->validated();
        $fields = $this->fields($record->exists ? $record : null);
        $newUploads = [];

        foreach ($fields as $field) {
            $name = $field['name'];
            switch ($field['type']) {
                case 'image':
                case 'file':
                    unset($data[$name]);
                    if ($request->hasFile($name)) {
                        $this->pendingDeletes[] = $record->{$name};
                        $record->{$name} = $newUploads[] = $this->media->store($request->file($name), $this->mediaDirectory);
                    } elseif ($request->boolean("remove_{$name}")) {
                        $this->pendingDeletes[] = $record->{$name};
                        $record->{$name} = null;
                    }
                    break;
                case 'password':
                    if (blank($data[$name] ?? null)) {
                        unset($data[$name]);
                    }
                    break;
                case 'toggle':
                    $data[$name] = $request->boolean($name);
                    break;
                case 'list':
                    $data[$name] = array_values(array_filter(array_map('trim', (array) ($data[$name] ?? [])), 'strlen'));
                    break;
                case 'keyvalue':
                    $data[$name] = array_values(array_filter(array_map(
                        fn ($row) => ['label' => trim((string) ($row['label'] ?? '')), 'value' => trim((string) ($row['value'] ?? ''))],
                        (array) ($data[$name] ?? [])
                    ), fn ($row) => $row['label'] !== '' || $row['value'] !== ''));
                    break;
                case 'gallery':
                case 'attachments':
                    unset($data[$name]);
                    break;
            }
        }

        try {
            DB::transaction(function () use ($record, $data, $request) {
                $record->fill(array_intersect_key($data, array_flip($record->getFillable())));
                $record->save();
                $this->afterSave($record, $request);
            });
        } catch (\Throwable $e) {
            // Roll back files written for a save that failed.
            array_map(fn ($p) => $this->media->delete($p), $newUploads);
            throw $e;
        }

        foreach (array_filter($this->pendingDeletes) as $path) {
            $this->media->delete($path);
        }
        $this->pendingDeletes = [];
        cache()->forget('site-nav');
        cache()->forget('sitemap.xml');
    }

    /** Queue a stored file for deletion after a successful commit. */
    protected function deleteAfterCommit(?string $path): void
    {
        $this->pendingDeletes[] = $path;
    }

    /** @return array<string, string> */
    protected function meta(): array
    {
        return [
            'slug' => $this->slug,
            'singular' => $this->singular,
            'plural' => $this->plural,
            'description' => $this->description,
        ];
    }

    /**
     * @param  iterable<mixed>  $items
     * @return list<array{value: mixed, label: string}>
     */
    protected static function options(iterable $items, string $value = 'id', string $label = 'name'): array
    {
        $out = [];
        foreach ($items as $key => $item) {
            $out[] = is_array($item) || is_object($item)
                ? ['value' => data_get($item, $value), 'label' => (string) data_get($item, $label)]
                : ['value' => $key, 'label' => (string) $item];
        }

        return $out;
    }
}
