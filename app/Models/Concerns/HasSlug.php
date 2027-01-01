<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

/**
 * Generates a unique slug from the model's name/title when none is given.
 */
trait HasSlug
{
    public static function bootHasSlug(): void
    {
        static::saving(function ($model) {
            $source = $model->slugSource();
            if (blank($model->slug)) {
                $model->slug = $model->uniqueSlug(Str::slug((string) $model->{$source}));
            } else {
                $model->slug = $model->uniqueSlug(Str::slug($model->slug));
            }
        });
    }

    protected function slugSource(): string
    {
        return property_exists($this, 'slugFrom') ? $this->slugFrom : 'name';
    }

    protected function uniqueSlug(string $base): string
    {
        $base = $base !== '' ? Str::limit($base, 180, '') : Str::lower(Str::random(8));
        $slug = $base;
        $i = 2;
        $query = fn (string $s) => static::query()
            ->when(method_exists($this, 'bootSoftDeletes'), fn ($q) => $q->withTrashed())
            ->where('slug', $s)
            ->when($this->exists, fn ($q) => $q->whereKeyNot($this->getKey()))
            ->exists();

        while ($query($slug)) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
