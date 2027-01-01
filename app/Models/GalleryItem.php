<?php

namespace App\Models;

use App\Models\Concerns\HasMediaUrls;
use App\Models\Concerns\Sortable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GalleryItem extends Model
{
    use HasFactory, HasMediaUrls, Sortable;

    public const CATEGORIES = [
        'products' => 'Products',
        'facilities' => 'Factory & warehouse',
        'office' => 'Office',
        'events' => 'Events & trade fairs',
        'team' => 'Team',
    ];

    protected $fillable = ['title', 'caption', 'category', 'image_path', 'taken_on', 'sort_order', 'is_active'];

    protected $appends = ['image_url'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'taken_on' => 'date:Y-m-d'];
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->mediaUrl($this->image_path);
    }
}
