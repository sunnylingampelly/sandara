<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Role;
use App\Http\Requests\Admin\UserRequest;
use App\Models\User;
use App\Support\Field;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class UserController extends ResourceController
{
    protected string $model = User::class;

    protected string $request = UserRequest::class;

    protected string $slug = 'users';

    protected string $singular = 'User';

    protected string $plural = 'Admin users';

    protected string $description = 'People who can sign in to this admin panel.';

    protected array $searchable = ['name', 'email'];

    protected function applySort(Builder $query): Builder
    {
        return $query->orderBy('name');
    }

    protected function columns(): array
    {
        return [
            ['key' => 'name', 'label' => 'Name', 'type' => 'title'],
            ['key' => 'email', 'label' => 'Email'],
            ['key' => 'role', 'label' => 'Role', 'type' => 'badge'],
            ['key' => 'is_active', 'label' => 'Active', 'type' => 'boolean'],
            ['key' => 'last_login_at', 'label' => 'Last sign-in', 'type' => 'date'],
        ];
    }

    protected function filters(): array
    {
        return [['key' => 'role', 'label' => 'All roles', 'options' => Role::options()]];
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('name', 'Full name', 'text', ['required' => true, 'width' => 'half']),
            Field::make('email', 'Email', 'email', ['required' => true, 'width' => 'half']),
            Field::make('role', 'Role', 'select', ['required' => true, 'width' => 'half', 'default' => Role::Editor->value, 'options' => Role::options(),
                'help' => 'Super admin: everything. Administrator: content, enquiries and settings. Content editor: website content. Sales team: enquiries only.']),
            Field::make('is_active', 'Can sign in', 'toggle', ['width' => 'half', 'default' => true]),
            Field::make('password', $record ? 'New password' : 'Password', 'password', ['required' => ! $record, 'help' => $record ? 'Leave empty to keep the current password.' : 'At least 10 characters with letters and numbers.']),
        ];
    }
}
