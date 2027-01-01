<?php

namespace App\Services;

use App\Jobs\OptimizeUploadedImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Stores and resolves uploaded media on the configured disk (local "public" or S3-compatible).
 */
class MediaService
{
    private const OPTIMIZABLE = ['image/jpeg', 'image/png', 'image/webp'];

    public function disk(): string
    {
        return (string) config('sandara.media_disk', 'public');
    }

    public function store(UploadedFile $file, string $directory): string
    {
        $extension = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension() ?: 'bin');
        $name = Str::lower((string) Str::ulid()).'.'.$extension;
        $path = $file->storeAs('media/'.trim($directory, '/'), $name, ['disk' => $this->disk(), 'visibility' => 'public']);

        if (in_array($file->getMimeType(), self::OPTIMIZABLE, true)) {
            OptimizeUploadedImage::dispatch($this->disk(), $path);
        }

        return $path;
    }

    public function delete(?string $path): void
    {
        if ($this->isManaged($path)) {
            Storage::disk($this->disk())->delete($path);
        }
    }

    public function url(?string $path): ?string
    {
        if (blank($path)) {
            return null;
        }
        if (Str::startsWith($path, ['http://', 'https://', '/'])) {
            return $path;
        }

        return Storage::disk($this->disk())->url($path);
    }

    /** Only files this service created are ever deleted. */
    private function isManaged(?string $path): bool
    {
        return filled($path) && Str::startsWith($path, 'media/');
    }
}
