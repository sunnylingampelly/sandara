<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * Reduces oversized uploads to a sensible longest edge so public pages stay fast on mobile data.
 */
class OptimizeUploadedImage implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public function __construct(public string $disk, public string $path) {}

    public function handle(): void
    {
        if (! function_exists('imagecreatefromstring')) {
            return;
        }
        $storage = Storage::disk($this->disk);
        if (! $storage->exists($this->path)) {
            return;
        }

        $binary = $storage->get($this->path);
        $info = @getimagesizefromstring($binary);
        if (! $info) {
            return;
        }
        [$width, $height] = $info;
        $maxEdge = (int) config('sandara.image_max_edge', 2000);
        if (max($width, $height) <= $maxEdge) {
            return;
        }

        $source = @imagecreatefromstring($binary);
        if (! $source) {
            return;
        }
        $ratio = $maxEdge / max($width, $height);
        $newW = (int) round($width * $ratio);
        $newH = (int) round($height * $ratio);
        $target = imagecreatetruecolor($newW, $newH);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        imagecopyresampled($target, $source, 0, 0, 0, 0, $newW, $newH, $width, $height);

        ob_start();
        match ($info['mime']) {
            'image/png' => imagepng($target, null, 8),
            'image/webp' => imagewebp($target, null, 82),
            default => imagejpeg($target, null, 82),
        };
        $output = (string) ob_get_clean();
        imagedestroy($source);
        imagedestroy($target);

        if ($output !== '') {
            $storage->put($this->path, $output, ['visibility' => 'public']);
            Log::info('Optimized uploaded image', ['path' => $this->path, 'from' => "{$width}x{$height}", 'to' => "{$newW}x{$newH}"]);
        }
    }
}
