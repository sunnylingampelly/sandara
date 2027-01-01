<?php

namespace App\Http\Requests\Admin;

use App\Models\TeamMember;
use Illuminate\Validation\Rule;

class TeamMemberRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'alias' => ['nullable', 'string', 'max:255'],
            'position' => ['required', 'string', 'max:255'],
            'department' => ['required', Rule::in(array_keys(TeamMember::DEPARTMENTS))],
            'bio' => ['nullable', 'string', 'max:3000'],
            'photo_path' => $this->image(),
            'linkedin_url' => ['nullable', 'url:http,https', 'max:255'],
            ...$this->visibilityRules(),
        ];
    }
}
