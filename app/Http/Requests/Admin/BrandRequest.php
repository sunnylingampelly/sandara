<?php

namespace App\Http\Requests\Admin;

use App\Models\Brand;
use Illuminate\Validation\Rule;

class BrandRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash', Rule::unique('brands', 'slug')->ignore($this->recordId())],
            'type' => ['required', Rule::in(array_keys(Brand::TYPES))],
            'tagline' => ['nullable', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:20000'],
            'founded_year' => ['nullable', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'logo_path' => $this->image(),
            'cover_path' => $this->image(),
            'website_url' => ['nullable', 'url:http,https', 'max:255'],
            'facebook_url' => ['nullable', 'url:http,https', 'max:255'],
            'instagram_url' => ['nullable', 'url:http,https', 'max:255'],
            'highlights' => ['nullable', 'array', 'max:12'],
            'highlights.*' => ['nullable', 'string', 'max:160'],
            ...$this->visibilityRules(),
            ...$this->seoRules(),
        ];
    }
}
