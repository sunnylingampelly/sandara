<?php

namespace App\Enums;

enum EnquiryType: string
{
    case Product = 'product';
    case Quote = 'quote';
    case Callback = 'callback';
    case Contact = 'contact';

    public function label(): string
    {
        return match ($this) {
            self::Product => 'Product enquiry',
            self::Quote => 'Quotation request',
            self::Callback => 'Callback request',
            self::Contact => 'General message',
        };
    }

    /** @return array<int, array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(fn (self $t) => ['value' => $t->value, 'label' => $t->label()], self::cases());
    }
}
