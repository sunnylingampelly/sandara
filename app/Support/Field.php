<?php

namespace App\Support;

/**
 * Fluent-free helpers that build admin form field definitions (see ResourceController).
 */
class Field
{
    /** @return array<string, mixed> */
    public static function make(string $name, string $label, string $type = 'text', array $extra = []): array
    {
        return ['name' => $name, 'label' => $label, 'type' => $type, 'section' => 'Details', 'width' => 'full', ...$extra];
    }

    /** @return list<array<string, mixed>> */
    public static function seo(): array
    {
        return [
            self::make('seo_title', 'SEO title', 'text', ['section' => 'Search engines', 'help' => 'Optional. Defaults to the name. Keep under 60 characters.', 'maxLength' => 255]),
            self::make('seo_description', 'SEO description', 'textarea', ['section' => 'Search engines', 'help' => 'Optional. 120–160 characters shown in Google results.', 'maxLength' => 320]),
        ];
    }

    /** @return list<array<string, mixed>> */
    public static function visibility(bool $withSort = true): array
    {
        $fields = [self::make('is_active', 'Show on website', 'toggle', ['section' => 'Visibility', 'default' => true, 'width' => 'half'])];
        if ($withSort) {
            $fields[] = self::make('sort_order', 'Display order', 'number', ['section' => 'Visibility', 'default' => 0, 'width' => 'half', 'help' => 'Lower numbers appear first.']);
        }

        return $fields;
    }
}
