<?php

namespace App\Http\Requests\Admin;

use App\Enums\Role;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UserRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        $creating = $this->recordId() === null;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($this->recordId())],
            'role' => ['required', Rule::enum(Role::class)],
            'is_active' => ['boolean'],
            'password' => [$creating ? 'required' : 'nullable', 'string', Password::min(10)->letters()->numbers()],
        ];
    }

    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();
        if (is_string($this->email)) {
            $this->merge(['email' => strtolower(trim($this->email))]);
        }
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($v) {
            // Prevent an administrator locking themselves out.
            if ($this->recordId() === $this->user()->id) {
                if ($this->input('role') !== $this->user()->role->value) {
                    $v->errors()->add('role', 'You cannot change your own role.');
                }
                if (! $this->boolean('is_active')) {
                    $v->errors()->add('is_active', 'You cannot deactivate your own account.');
                }
            }
        });
    }
}
