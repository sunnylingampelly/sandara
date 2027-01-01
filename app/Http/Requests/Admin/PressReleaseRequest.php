<?php

namespace App\Http\Requests\Admin;

use Illuminate\Validation\Rule;

class PressReleaseRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash', Rule::unique('press_releases', 'slug')->ignore($this->recordId())],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:50000'],
            'cover_path' => $this->image(),
            'status' => ['required', Rule::in(['draft', 'published'])],
            'published_at' => ['nullable', 'required_if:status,published', 'date'],
            ...$this->seoRules(),
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['published_at.required_if' => 'Choose a publish date to publish this release.'];
    }
}
