<?php

namespace App\Http\Requests\Public;

use App\Enums\EnquiryType;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Public enquiry form. Keep the rules in step with the client-side checks in
 * resources/js/Components/public/EnquiryForm.tsx so visitors see the same messages.
 */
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
            // The form states that sending it means agreeing to be contacted about the request.
            'consent' => true,
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $type = $this->input('type');

        return [
            'type' => ['required', Rule::enum(EnquiryType::class)],
            'name' => ['required', 'string', 'min:2', 'max:120', 'regex:/\p{L}/u'],
            'email' => ['required', 'string', 'max:190', 'email:rfc,filter'],
            'phone' => ['nullable', 'required_if:type,callback', 'string', 'max:40', 'regex:/^\+?[0-9\s().\-]+$/', $this->phoneDigits(...)],
            'company' => ['nullable', 'string', 'max:190'],
            'country' => ['nullable', 'string', 'max:100'],
            'product_id' => ['nullable', 'integer', Rule::exists('products', 'id')->where('is_active', true)->whereNull('deleted_at')],
            'product_name' => [
                Rule::requiredIf(in_array($type, ['quote', 'product'], true) && blank($this->input('product_id'))),
                'nullable', 'string', 'max:190',
            ],
            'quantity' => ['nullable', 'string', 'max:64', 'regex:/\d/'],
            'unit' => ['nullable', Rule::in(self::UNITS)],
            'destination' => ['nullable', 'string', 'max:190'],
            'timeframe' => ['nullable', Rule::in(self::TIMEFRAMES)],
            'preferred_date' => ['nullable', 'date', 'after_or_equal:today'],
            'preferred_time' => ['nullable', 'string', 'max:32'],
            'message' => ['nullable', 'required_if:type,contact', 'string', $type === 'contact' ? 'min:10' : 'min:0', 'max:3000'],
            'consent' => ['accepted'],
            'source_url' => ['nullable', 'string', 'max:500'],
            // Honeypot: real visitors never see or fill this field.
            'website' => ['nullable', 'string', 'max:255'],
        ];
    }

    /** International numbers have 7 to 15 digits (ITU E.164), whatever the formatting. */
    private function phoneDigits(string $attribute, mixed $value, Closure $fail): void
    {
        $digits = strlen((string) preg_replace('/\D/', '', (string) $value));
        if ($digits < 7 || $digits > 15) {
            $fail('Please enter a valid phone number, including the country code.');
        }
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'name.required' => 'Please enter your name.',
            'name.min' => 'Please enter your full name.',
            'name.regex' => 'Please enter your name.',
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email address, e.g. name@company.com.',
            'phone.required_if' => 'Please enter a phone number so we can call you back.',
            'phone.regex' => 'Please enter a valid phone number, including the country code.',
            'product_name.required' => 'Please tell us which product you need.',
            'quantity.regex' => 'Please enter a quantity as a number, e.g. 20.',
            'message.required_if' => 'Please tell us how we can help.',
            'message.min' => 'Please add a little more detail (at least 10 characters).',
            'message.max' => 'Please keep your message under 3,000 characters.',
            'preferred_date.after_or_equal' => 'Please choose today or a future date.',
        ];
    }

    public function isSpam(): bool
    {
        return filled($this->input('website'));
    }
}
