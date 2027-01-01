<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\AchievementRequest;
use App\Models\Achievement;
use App\Support\Field;
use Illuminate\Database\Eloquent\Model;

class AchievementController extends ResourceController
{
    protected string $model = Achievement::class;

    protected string $request = AchievementRequest::class;

    protected string $slug = 'achievements';

    protected string $singular = 'Achievement';

    protected string $plural = 'Achievements';

    protected array $searchable = ['title', 'awarded_by'];

    protected string $mediaDirectory = 'achievements';

    protected function columns(): array
    {
        return [
            ['key' => 'image_url', 'label' => '', 'type' => 'image'],
            ['key' => 'title', 'label' => 'Award', 'type' => 'title'],
            ['key' => 'year', 'label' => 'Year'],
            ['key' => 'awarded_by', 'label' => 'Awarded by'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
        ];
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('title', 'Award or achievement', 'text', ['required' => true]),
            Field::make('year', 'Year', 'number', ['width' => 'half']),
            Field::make('awarded_by', 'Awarded by', 'text', ['width' => 'half']),
            Field::make('description', 'Description', 'textarea'),
            Field::make('image_path', 'Photo', 'image', ['width' => 'half']),
            Field::make('link_url', 'Link to source', 'url', ['width' => 'half']),
            ...Field::visibility(),
        ];
    }
}
