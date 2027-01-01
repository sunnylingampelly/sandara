<?php

namespace App\Models;

use App\Models\Concerns\HasMediaUrls;
use App\Models\Concerns\Sortable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    use HasFactory, HasMediaUrls, Sortable;

    public const TYPES = ['registration' => 'Company registration', 'quality' => 'Quality & food safety', 'tax' => 'Tax & trade'];

    protected $fillable = [
        'office_id', 'title', 'issuer', 'country', 'type', 'reference_number', 'issued_on', 'expires_on',
        'description', 'image_path', 'document_path', 'sort_order', 'is_active',
    ];

    protected $appends = ['image_url', 'document_url'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'issued_on' => 'date:Y-m-d', 'expires_on' => 'date:Y-m-d'];
    }

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->mediaUrl($this->image_path);
    }

    public function getDocumentUrlAttribute(): ?string
    {
        return $this->mediaUrl($this->document_path);
    }
}
