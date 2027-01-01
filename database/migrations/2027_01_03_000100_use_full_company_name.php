<?php

use Illuminate\Support\Facades\Cache;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The company is to be named in full everywhere: "SANDARA Aung Co., Limited".
 * Rewrites the short name ("Sandara") and the older legal spelling in saved settings
 * and page content. Lower-case "sandara" (domain, email addresses) is left alone.
 */
return new class extends Migration
{
    private const FULL = 'SANDARA Aung Co., Limited';

    public function up(): void
    {
        foreach (DB::table('settings')->get(['id', 'value']) as $row) {
            $this->rewrite('settings', $row->id, ['value' => $row->value]);
        }

        foreach (DB::table('pages')->get(['id', 'title', 'summary', 'body', 'seo_title', 'seo_description']) as $row) {
            $this->rewrite('pages', $row->id, (array) $row);
        }

        Cache::forget('site-settings');
        Cache::forget('site-nav');
        Cache::forget('sitemap.xml');
    }

    /** @param  array<string, mixed>  $columns */
    private function rewrite(string $table, int $id, array $columns): void
    {
        unset($columns['id']);
        $changes = [];

        foreach ($columns as $column => $value) {
            if (! is_string($value) || $value === '') {
                continue;
            }
            $new = str_replace(['Sandara (San Dara Aung Company Limited)', 'San Dara Aung Company Limited'], self::FULL, $value);
            $new = preg_replace('/\bSandara\b(?!\.hk)/u', self::FULL, $new) ?? $new;
            if ($new !== $value) {
                $changes[$column] = $new;
            }
        }

        if ($changes) {
            DB::table($table)->where('id', $id)->update($changes);
        }
    }

    public function down(): void
    {
        // Content change only; nothing to undo structurally.
    }
};
