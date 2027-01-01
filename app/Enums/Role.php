<?php

namespace App\Enums;

enum Role: string
{
    case SuperAdmin = 'super_admin';
    case Admin = 'admin';
    case Editor = 'editor';
    case Sales = 'sales';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super admin',
            self::Admin => 'Administrator',
            self::Editor => 'Content editor',
            self::Sales => 'Sales team',
        };
    }

    /**
     * Abilities granted to each role. Checked by policies and gates.
     *
     * @return list<string>
     */
    public function abilities(): array
    {
        return match ($this) {
            self::SuperAdmin => ['manage-content', 'manage-enquiries', 'manage-settings', 'manage-users'],
            self::Admin => ['manage-content', 'manage-enquiries', 'manage-settings'],
            self::Editor => ['manage-content'],
            self::Sales => ['manage-enquiries'],
        };
    }

    /** @return array<int, array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(fn (self $r) => ['value' => $r->value, 'label' => $r->label()], self::cases());
    }
}
