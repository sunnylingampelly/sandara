<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Base request for admin content forms. Authorization is enforced by the controller's
 * policy checks before the request is resolved; these rules cover validation only.
 */
abstract class ContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function recordId(): ?int
    {
        $id = $this->route('id');

        return $id !== null ? (int) $id : null;
    }

    /** @return list<string> */
    protected function image(): array
    {
        return ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:'.config('sandara.max_image_kb')];
    }

    /** @return list<string> */
    protected function document(): array
    {
        return ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:'.config('sandara.max_document_kb')];
    }

    /** @return array<string, list<string>> */
    protected function seoRules(): array
    {
        return ['seo_title' => ['nullable', 'string', 'max:255'], 'seo_description' => ['nullable', 'string', 'max:320']];
    }

    /** @return array<string, list<string>> */
    protected function visibilityRules(): array
    {
        return ['is_active' => ['boolean'], 'sort_order' => ['nullable', 'integer', 'min:0', 'max:100000']];
    }

    protected function prepareForValidation(): void
    {
        foreach (['is_active', 'is_featured', 'is_headquarters', 'is_published'] as $flag) {
            if ($this->has($flag)) {
                $this->merge([$flag => filter_var($this->input($flag), FILTER_VALIDATE_BOOLEAN)]);
            }
        }
        if ($this->has('sort_order') && $this->input('sort_order') === null) {
            $this->merge(['sort_order' => 0]);
        }
    }
}
