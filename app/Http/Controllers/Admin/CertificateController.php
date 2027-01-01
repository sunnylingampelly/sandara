<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\CertificateRequest;
use App\Models\Certificate;
use App\Models\Office;
use App\Support\Field;
use Illuminate\Database\Eloquent\Model;

class CertificateController extends ResourceController
{
    protected string $model = Certificate::class;

    protected string $request = CertificateRequest::class;

    protected string $slug = 'certificates';

    protected string $singular = 'Certificate';

    protected string $plural = 'Certificates';

    protected array $searchable = ['title', 'issuer', 'country', 'reference_number'];

    protected string $mediaDirectory = 'certificates';

    protected function columns(): array
    {
        return [
            ['key' => 'image_url', 'label' => '', 'type' => 'image'],
            ['key' => 'title', 'label' => 'Certificate', 'type' => 'title'],
            ['key' => 'country', 'label' => 'Country'],
            ['key' => 'document_url', 'label' => 'Document', 'type' => 'link'],
            ['key' => 'is_active', 'label' => 'Visible', 'type' => 'boolean'],
        ];
    }

    protected function filters(): array
    {
        return [['key' => 'type', 'label' => 'All types', 'options' => self::options(Certificate::TYPES)]];
    }

    protected function fields(?Model $record): array
    {
        return [
            Field::make('title', 'Certificate title', 'text', ['required' => true]),
            Field::make('type', 'Type', 'select', ['required' => true, 'width' => 'half', 'default' => 'registration', 'options' => self::options(Certificate::TYPES)]),
            Field::make('office_id', 'Company entity', 'select', ['width' => 'half', 'placeholder' => 'Group-wide', 'options' => self::options(Office::query()->ordered()->get(['id', 'name']))]),
            Field::make('issuer', 'Issued by', 'text', ['width' => 'half']),
            Field::make('country', 'Country', 'text', ['width' => 'half']),
            Field::make('reference_number', 'Certificate number', 'text', ['width' => 'half']),
            Field::make('issued_on', 'Issue date', 'date', ['width' => 'half']),
            Field::make('expires_on', 'Expiry date', 'date', ['width' => 'half']),
            Field::make('description', 'Description', 'textarea'),
            Field::make('image_path', 'Preview image', 'image', ['section' => 'Files', 'width' => 'half']),
            Field::make('document_path', 'Certificate document', 'file', ['section' => 'Files', 'width' => 'half', 'accept' => '.pdf,image/*', 'help' => 'PDF or image, up to 10 MB. Check it is the correct document before publishing.']),
            ...Field::visibility(),
        ];
    }
}
