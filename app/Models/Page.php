<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use HasFactory;

    /** Pages the public site expects to exist. Admins can edit but not delete them. */
    public const SYSTEM_SLUGS = [
        'about', 'brand-guidelines', 'privacy-policy', 'terms-and-conditions', 'cookie-policy',
    ];

    protected $fillable = ['slug', 'title', 'summary', 'body', 'attachments', 'is_published', 'seo_title', 'seo_description'];

    protected function casts(): array
    {
        return ['is_published' => 'boolean', 'attachments' => 'array'];
    }

    public function isSystem(): bool
    {
        return in_array($this->slug, self::SYSTEM_SLUGS, true);
    }
}
