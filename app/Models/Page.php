<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use HasFactory;

    /**
     * Pages the public site links to. Their address is fixed; if one is deleted or
     * unpublished, its links are hidden and its address returns 404.
     */
    public const SYSTEM_SLUGS = [
        'about', 'brand-guidelines', 'privacy-policy', 'terms-and-conditions', 'cookie-policy',
    ];

    /** Top-level addresses already used by the site, so custom pages cannot take them. */
    public const RESERVED_SLUGS = [
        'admin', 'api', 'brands', 'build', 'contact', 'credits', 'enquiries', 'gallery', 'global-presence',
        'images', 'login', 'logout', 'more', 'press-releases', 'products', 'quote', 'robots', 'search',
        'sitemap', 'storage', 'team', 'certificates', 'achievements', 'up',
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
