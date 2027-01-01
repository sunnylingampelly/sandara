<?php

namespace App\Http\Requests\Admin;

class OfficeRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'country' => ['required', 'string', 'max:255'],
            'country_code' => ['required', 'string', 'size:2', 'alpha'],
            'city' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'phone' => ['nullable', 'string', 'max:32', 'regex:/^[+0-9\s().\-]{6,32}$/'],
            'email' => ['nullable', 'email:rfc', 'max:255'],
            'map_url' => ['nullable', 'url:http,https', 'max:500'],
            'entity_type' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'is_headquarters' => ['boolean'],
            ...$this->visibilityRules(),
        ];
    }

    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();
        if (is_string($this->country_code)) {
            $this->merge(['country_code' => strtoupper(trim($this->country_code))]);
        }
    }
}
