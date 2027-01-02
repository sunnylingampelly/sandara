<?php

namespace Database\Seeders;

use Illuminate\Support\Facades\DB;

/**
 * Fills in the starting summary and description for the seeded products
 * (database/data/product-copy.php). Only empty fields are filled, so text an admin
 * has written is never replaced.
 */
class ProductCopy
{
    /** @return array<string, array{summary: string, about: string, uses: list<string>}> */
    public static function all(): array
    {
        return require database_path('data/product-copy.php');
    }

    public static function description(array $copy): string
    {
        $uses = implode("\n", array_map(fn (string $u) => "- {$u}", $copy['uses']));

        return $copy['about']."\n\n## Common uses\n\n".$uses
            ."\n\n## Ordering\n\nTell us the grade, quantity, packing and destination port you need. We will reply with specifications, availability and a quotation, usually within two business days.";
    }

    /** Returns the number of products updated. */
    public static function fillEmpty(): int
    {
        $updated = 0;

        foreach (self::all() as $slug => $copy) {
            $product = DB::table('products')->where('slug', $slug)->first(['id', 'summary', 'description']);
            if (! $product) {
                continue;
            }

            $changes = array_filter([
                'summary' => blank($product->summary) ? $copy['summary'] : null,
                'description' => blank($product->description) ? self::description($copy) : null,
            ]);

            if ($changes) {
                DB::table('products')->where('id', $product->id)->update($changes + ['updated_at' => now()]);
                $updated++;
            }
        }

        return $updated;
    }
}
