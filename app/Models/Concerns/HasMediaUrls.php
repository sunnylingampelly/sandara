<?php

namespace App\Models\Concerns;

use App\Services\MediaService;

trait HasMediaUrls
{
    protected function mediaUrl(?string $path): ?string
    {
        return app(MediaService::class)->url($path);
    }
}
