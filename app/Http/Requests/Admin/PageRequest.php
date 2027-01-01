<?php

namespace App\Http\Requests\Admin;

use App\Models\Page;
use Illuminate\Validation\Rule;

class PageRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        $page = $this->recordId() ? Page::query()->find($this->recordId()) : null;

        return [
            'title' => ['required', 'string', 'max:255'],
            // System page slugs are fixed because the public routes depend on them.
            'slug' => $page?->isSystem()
                ? ['required', Rule::in([$page->slug])]
                : ['required', 'string', 'max:190', 'alpha_dash', Rule::unique('pages', 'slug')->ignore($this->recordId())],
            'summary' => ['nullable', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:100000'],
            'is_published' => ['boolean'],
            'attachments_sync' => ['nullable', 'boolean'],
            'attachments_existing' => ['nullable', 'array', 'max:20'],
            'attachments_existing.*.path' => ['required', 'string', 'max:255'],
            'attachments_existing.*.label' => ['nullable', 'string', 'max:160'],
            'attachments_new' => ['nullable', 'array', 'max:10'],
            'attachments_new.*' => $this->document(),
            ...$this->seoRules(),
        ];
    }
}
