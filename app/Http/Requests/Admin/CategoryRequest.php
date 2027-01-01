<?php

namespace App\Http\Requests\Admin;

use Illuminate\Validation\Rule;

class CategoryRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash', Rule::unique('categories', 'slug')->ignore($this->recordId())],
            'summary' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:10000'],
            'icon' => ['nullable', 'string', 'max:64'],
            'image_path' => $this->image(),
            ...$this->visibilityRules(),
            ...$this->seoRules(),
        ];
    }
}
