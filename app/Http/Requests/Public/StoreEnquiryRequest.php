<?php

namespace App\Http\Requests\Public;

use App\Enums\EnquiryType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEnquiryRequest extends FormRequest
{
    public const UNITS = ['kg', 'MT', 'tons', 'bags', 'cartons', 'containers', 'pieces'];

    public const TIMEFRAMES = ['Immediately', 'Within 1 month', '1–3 months', '3–6 months', 'Just researching'];

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => is_string($this->email) ? strtolower(trim($this->email)) : $this->email,
            'phone' => is_string($this->phone) ? trim($this->phone) : $this->phone,
            'consent' => filter_var($this->consent, FILTER_VALIDATE_BOOLEAN),
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(EnquiryType::class)],
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:190'],
            'phone' => ['nullable', 'required_if:type,callback', 'string', 'max:40', 'regex:/^[+0-9\s().\-]{6,40}$/'],
            'company' => ['nullable', 'string', 'max:190'],
            'country' => ['nullable', 'string', 'max:100'],
            'product_id' => ['nullable', 'integer', Rule::exists('products', 'id')->where('is_active', true)->whereNull('deleted_at')],
            'product_name' => ['nullable', 'string', 'max:190'],
            'quantity' => ['nullable', 'string', 'max:64'],
            'unit' => ['nullable', Rule::in(self::UNITS)],
            'destination' => ['nullable', 'string', 'max:190'],
            'timeframe' => ['nullable', Rule::in(self::TIMEFRAMES)],
            'preferred_date' => ['nullable', 'date', 'after_or_equal:today'],
            'preferred_time' => ['nullable', 'string', 'max:32'],
            'message' => ['nullable', 'required_if:type,contact', 'string', 'max:3000'],
            'consent' => ['accepted'],
            'source_url' => ['nullable', 'string', 'max:500'],
            // Honeypot: real visitors never see or fill this field.
            'website' => ['nullable', 'string', 'max:255'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'phone.required_if' => 'Please enter a phone number so we can call you back.',
            'phone.regex' => 'Please enter a valid phone number, including the country code.',
            'message.required_if' => 'Please tell us how we can help.',
            'consent.accepted' => 'Please agree to be contacted about your request.',
            'preferred_date.after_or_equal' => 'Please choose today or a future date.',
        ];
    }

    public function isSpam(): bool
    {
        return filled($this->input('website'));
    }
}
