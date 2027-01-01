<?php

namespace App\Http\Requests\Admin;

use App\Models\GalleryItem;
use Illuminate\Validation\Rule;

class GalleryItemRequest extends ContentRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        $image = $this->image();
        if ($this->recordId() === null) {
            $image[0] = 'required';
        }

        return [
            'title' => ['required', 'string', 'max:255'],
            'caption' => ['nullable', 'string', 'max:500'],
            'category' => ['required', Rule::in(array_keys(GalleryItem::CATEGORIES))],
            'image_path' => $image,
            'taken_on' => ['nullable', 'date', 'before_or_equal:today'],
            ...$this->visibilityRules(),
        ];
    }
}
