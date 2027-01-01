<?php

namespace App\Support;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Office;
use App\Models\Product;
use App\Models\PressRelease;
use Illuminate\Support\Str;

/**
 * Shapes models into the minimal payloads public pages need (keeps Inertia props small).
 */
class Presenter
{
    /** Render admin-authored Markdown safely (raw HTML escaped, unsafe links dropped). */
    public static function markdown(?string $text): ?string
    {
        if (blank($text)) {
            return null;
        }

        return Str::markdown($text, ['html_input' => 'escape', 'allow_unsafe_links' => false]);
    }

    /** @return array<string, mixed> */
    public static function productCard(Product $p): array
    {
        return [
            'id' => $p->id,
            'name' => $p->name,
            'slug' => $p->slug,
            'summary' => $p->summary,
            'origin' => $p->origin,
            'image' => $p->relationLoaded('primaryImage') ? $p->primaryImage?->url : null,
            'category' => $p->relationLoaded('category') && $p->category ? ['name' => $p->category->name, 'slug' => $p->category->slug, 'icon' => $p->category->icon] : null,
            'brand' => $p->relationLoaded('brand') && $p->brand ? ['name' => $p->brand->name, 'slug' => $p->brand->slug] : null,
        ];
    }

    /** @return array<string, mixed> */
    public static function productDetail(Product $p): array
    {
        return [
            ...self::productCard($p),
            'description' => self::markdown($p->description),
            'packaging' => $p->packaging,
            'grades' => $p->grades,
            'minOrder' => $p->min_order_quantity,
            'supplyCapacity' => $p->supply_capacity,
            'hsCode' => $p->hs_code,
            'specifications' => array_values(array_filter($p->specifications ?? [], fn ($s) => filled($s['label'] ?? null) && filled($s['value'] ?? null))),
            'images' => $p->images->map(fn ($i) => ['id' => $i->id, 'url' => $i->url, 'alt' => $i->alt ?: $p->name])->values(),
        ];
    }

    /** @return array<string, mixed> */
    public static function category(Category $c): array
    {
        return [
            'id' => $c->id,
            'name' => $c->name,
            'slug' => $c->slug,
            'summary' => $c->summary,
            'icon' => $c->icon,
            'image' => $c->image_url,
            'count' => $c->products_count ?? null,
        ];
    }

    /** @return array<string, mixed> */
    public static function brandCard(Brand $b): array
    {
        return [
            'id' => $b->id,
            'name' => $b->name,
            'slug' => $b->slug,
            'type' => $b->type,
            'typeLabel' => $b->type_label,
            'tagline' => $b->tagline,
            'summary' => $b->summary,
            'foundedYear' => $b->founded_year,
            'logo' => $b->logo_url,
            'cover' => $b->cover_url,
            'count' => $b->products_count ?? null,
        ];
    }

    /** @return array<string, mixed> */
    public static function office(Office $o): array
    {
        return $o->only(['id', 'name', 'country', 'country_code', 'city', 'address', 'phone', 'email', 'map_url', 'entity_type', 'description', 'is_headquarters']);
    }

    /** @return array<string, mixed> */
    public static function pressCard(PressRelease $p): array
    {
        return [
            'id' => $p->id,
            'title' => $p->title,
            'slug' => $p->slug,
            'excerpt' => $p->excerpt,
            'cover' => $p->cover_url,
            'publishedAt' => $p->published_at?->toDateString(),
        ];
    }
}
