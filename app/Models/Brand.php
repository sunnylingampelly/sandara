<?php

namespace App\Models;

use App\Models\Concerns\HasMediaUrls;
use App\Models\Concerns\HasSlug;
use App\Models\Concerns\Sortable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Brand extends Model
{
    use HasFactory, HasMediaUrls, HasSlug, Sortable;

    public const TYPES = [
        'trading' => 'Trading & export',
        'food' => 'Food products',
        'spices' => 'Spices',
        'restaurant' => 'Restaurant',
    ];

    protected $fillable = [
        'name', 'slug', 'type', 'tagline', 'summary', 'description', 'founded_year',
        'logo_path', 'cover_path', 'website_url', 'facebook_url', 'instagram_url',
        'highlights', 'sort_order', 'is_active', 'seo_title', 'seo_description',
    ];

    protected $appends = ['logo_url', 'cover_url', 'type_label'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'highlights' => 'array', 'founded_year' => 'integer'];
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function getLogoUrlAttribute(): ?string
    {
        return $this->mediaUrl($this->logo_path);
    }

    public function getCoverUrlAttribute(): ?string
    {
        return $this->mediaUrl($this->cover_path);
    }

    public function getTypeLabelAttribute(): string
    {
        return self::TYPES[$this->type] ?? ucfirst((string) $this->type);
    }
}
