<?php

namespace App\Models;

use App\Models\Concerns\HasMediaUrls;
use App\Models\Concerns\Sortable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    use HasFactory, HasMediaUrls, Sortable;

    public const DEPARTMENTS = ['leadership' => 'Leadership', 'operations' => 'Operations team'];

    protected $fillable = [
        'name', 'alias', 'position', 'department', 'bio', 'photo_path', 'linkedin_url', 'sort_order', 'is_active',
    ];

    protected $appends = ['photo_url'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function getPhotoUrlAttribute(): ?string
    {
        return $this->mediaUrl($this->photo_path);
    }
}
