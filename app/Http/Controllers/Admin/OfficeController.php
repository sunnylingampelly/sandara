<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\OfficeRequest;
use App\Models\Office;
use App\Support\Field;
use Illuminate\Database\Eloquent\Model;

class OfficeController extends ResourceController
{
    protected string $model = Office::class;

    protected string $request = OfficeRequest::class;

    protected string $slug = 'offices';

    protected string $singular = 'Office';

    protected string $plural = 'Offices & global presence';

    protected string $description = 'Company entities and contact points shown on Contact and Global presence.';

    protected array $searchable = ['name', 'country', 'city'];

    protected function columns(): array
    {
        return [
            ['key' => 'name', 'label' => 'Entity', 'type' => 'title'],
            ['key' => 'country', 'label' => 'Country'],
            ['key' => 'city', 'label' => 'City'],
            ['key' => 'is_headquarters', 'label' => 'HQ', 'type' => 'boolean'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
        ];
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('name', 'Company name', 'text', ['required' => true]),
            Field::make('country', 'Country', 'text', ['required' => true, 'width' => 'half']),
            Field::make('country_code', 'Country code', 'text', ['required' => true, 'width' => 'half', 'maxLength' => 2, 'help' => 'Two letters, e.g. MM, US, TH.']),
            Field::make('city', 'City', 'text', ['width' => 'half']),
            Field::make('entity_type', 'Entity type', 'text', ['width' => 'half', 'placeholder' => 'e.g. Limited Liability Company']),
            Field::make('address', 'Address', 'textarea'),
            Field::make('phone', 'Phone', 'text', ['width' => 'half']),
            Field::make('email', 'Email', 'email', ['width' => 'half']),
            Field::make('map_url', 'Map link', 'url', ['help' => 'Optional Google Maps link.']),
            Field::make('description', 'Short description', 'textarea'),
            Field::make('is_headquarters', 'Head office', 'toggle', ['section' => 'Visibility', 'width' => 'half']),
            ...Field::visibility(),
        ];
    }
}
