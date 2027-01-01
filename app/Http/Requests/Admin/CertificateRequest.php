<?php

namespace App\Http\Requests\Admin;

use App\Models\Certificate;
use Illuminate\Validation\Rule;

class CertificateRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'office_id' => ['nullable', 'integer', 'exists:offices,id'],
            'issuer' => ['nullable', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:255'],
            'type' => ['required', Rule::in(array_keys(Certificate::TYPES))],
            'reference_number' => ['nullable', 'string', 'max:255'],
            'issued_on' => ['nullable', 'date'],
            'expires_on' => ['nullable', 'date', 'after_or_equal:issued_on'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image_path' => $this->image(),
            'document_path' => $this->document(),
            ...$this->visibilityRules(),
        ];
    }
}
