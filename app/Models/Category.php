<?php

namespace App\Models;

use App\Models\Concerns\HasMediaUrls;
use App\Models\Concerns\HasSlug;
use App\Models\Concerns\Sortable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory, HasMediaUrls, HasSlug, Sortable;

    protected $fillable = [
        'name', 'slug', 'summary', 'description', 'icon', 'image_path',
        'sort_order', 'is_active', 'seo_title', 'seo_description',
    ];

    protected $appends = ['image_url'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'sort_order' => 'integer'];
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->mediaUrl($this->image_path);
    }
}
