<?php

namespace App\Http\Requests\Admin;

use Illuminate\Validation\Rule;

class ProductRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash', Rule::unique('products', 'slug')->ignore($this->recordId())],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'sku' => ['nullable', 'string', 'max:64', Rule::unique('products', 'sku')->ignore($this->recordId())],
            'summary' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:20000'],
            'origin' => ['nullable', 'string', 'max:255'],
            'packaging' => ['nullable', 'string', 'max:255'],
            'grades' => ['nullable', 'string', 'max:255'],
            'min_order_quantity' => ['nullable', 'string', 'max:255'],
            'supply_capacity' => ['nullable', 'string', 'max:255'],
            'hs_code' => ['nullable', 'string', 'max:32'],
            'specifications' => ['nullable', 'array', 'max:30'],
            'specifications.*.label' => ['nullable', 'string', 'max:100'],
            'specifications.*.value' => ['nullable', 'string', 'max:255'],
            'is_featured' => ['boolean'],
            'images_sync' => ['nullable', 'boolean'],
            'images_existing' => ['nullable', 'array', 'max:20'],
            'images_existing.*.id' => ['required', 'integer'],
            'images_existing.*.alt' => ['nullable', 'string', 'max:255'],
            'images_new' => ['nullable', 'array', 'max:12'],
            'images_new.*' => $this->image(),
            ...$this->visibilityRules(),
            ...$this->seoRules(),
        ];
    }
}
