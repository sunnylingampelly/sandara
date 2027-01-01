<?php

namespace App\Http\Requests\Admin;

class AchievementRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'year' => ['nullable', 'integer', 'min:1990', 'max:'.(date('Y') + 1)],
            'awarded_by' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:3000'],
            'image_path' => $this->image(),
            'link_url' => ['nullable', 'url:http,https', 'max:500'],
            ...$this->visibilityRules(),
        ];
    }
}
