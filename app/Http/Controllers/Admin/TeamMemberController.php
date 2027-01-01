<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\TeamMemberRequest;
use App\Models\TeamMember;
use App\Support\Field;
use Illuminate\Database\Eloquent\Model;

class TeamMemberController extends ResourceController
{
    protected string $model = TeamMember::class;

    protected string $request = TeamMemberRequest::class;

    protected string $slug = 'team';

    protected string $singular = 'Team member';

    protected string $plural = 'Team';

    protected array $searchable = ['name', 'alias', 'position'];

    protected string $mediaDirectory = 'team';

    protected function columns(): array
    {
        return [
            ['key' => 'photo_url', 'label' => '', 'type' => 'image'],
            ['key' => 'name', 'label' => 'Name', 'type' => 'title'],
            ['key' => 'position', 'label' => 'Position'],
            ['key' => 'department', 'label' => 'Group', 'type' => 'badge'],
            ['key' => 'sort_order', 'label' => 'Order', 'type' => 'number'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
        ];
    }

    protected function filters(): array
    {
        return [['key' => 'department', 'label' => 'All groups', 'options' => self::options(TeamMember::DEPARTMENTS)]];
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('name', 'Full name', 'text', ['required' => true, 'width' => 'half']),
            Field::make('alias', 'Also known as', 'text', ['width' => 'half']),
            Field::make('position', 'Position', 'text', ['required' => true, 'width' => 'half']),
            Field::make('department', 'Group', 'select', ['required' => true, 'width' => 'half', 'default' => 'operations', 'options' => self::options(TeamMember::DEPARTMENTS)]),
            Field::make('bio', 'Short biography', 'textarea'),
            Field::make('photo_path', 'Photo', 'image', ['width' => 'half', 'help' => 'Square portrait, at least 600 × 600 px.']),
            Field::make('linkedin_url', 'LinkedIn profile', 'url', ['width' => 'half']),
            ...Field::visibility(),
        ];
    }
}
