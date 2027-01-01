<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\MediaService;
use App\Services\SettingsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function __construct(private SettingsService $settings, private MediaService $media) {}

    public function edit(): Response
    {
        Gate::authorize('manage-settings');
        $values = $this->settings->all();
        $groups = [];

        foreach ($this->settings->schema() as $group => $fields) {
            $groups[] = [
                'key' => $group,
                'label' => ucfirst($group === 'seo' ? 'SEO' : $group),
                'fields' => collect($fields)->map(fn ($def, $key) => [
                    'name' => $key, 'label' => $def['label'], 'type' => $def['type'], 'help' => $def['help'] ?? null,
                ])->values(),
            ];
            foreach ($fields as $key => $def) {
                if ($def['type'] === 'image') {
                    $values[$key] = ['path' => $values[$key], 'url' => $this->media->url($values[$key])];
                }
            }
        }

        return Inertia::render('Admin/Settings', ['groups' => $groups, 'values' => $values]);
    }

    public function update(Request $request): RedirectResponse
    {
        Gate::authorize('manage-settings');
        $schema = collect($this->settings->schema())->collapse();
        $maxImage = config('sandara.max_image_kb');

        $rules = $schema->mapWithKeys(fn ($def, $key) => [$key => match ($def['type']) {
            'email' => ['nullable', 'email:rfc', 'max:255'],
            'url' => ['nullable', 'url:http,https', 'max:255'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', "max:{$maxImage}"],
            'textarea' => ['nullable', 'string', 'max:2000'],
            default => ['nullable', 'string', 'max:255'],
        }])->all();
        $rules['whatsapp_number'] = ['nullable', 'string', 'max:32', 'regex:/^\+?[0-9\s\-]{6,32}$/'];
        $rules['primary_phone'] = ['nullable', 'string', 'max:32', 'regex:/^\+?[0-9\s\-()]{6,32}$/'];
        $rules['founded_year'] = ['nullable', 'digits:4'];

        $validated = $request->validate($rules);
        $current = $this->settings->all();
        $values = [];
        $toDelete = [];

        foreach ($schema as $key => $def) {
            if ($def['type'] === 'image') {
                if ($request->hasFile($key)) {
                    $toDelete[] = $current[$key];
                    $values[$key] = $this->media->store($request->file($key), 'settings');
                } elseif ($request->boolean("remove_{$key}")) {
                    $toDelete[] = $current[$key];
                    $values[$key] = null;
                }

                continue;
            }
            if ($request->exists($key)) {
                $values[$key] = $validated[$key] ?? null;
            }
        }

        $this->settings->setMany($values);
        array_map(fn ($p) => $this->media->delete($p), array_filter($toDelete));
        cache()->forget('sitemap.xml');

        return back()->with('success', 'Settings saved.');
    }
}
