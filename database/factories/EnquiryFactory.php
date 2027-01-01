<?php

namespace Database\Factories;

use App\Enums\EnquiryStatus;
use App\Enums\EnquiryType;
use App\Models\Enquiry;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Enquiry>
 */
class EnquiryFactory extends Factory
{
    public function definition(): array
    {
        $type = fake()->randomElement(EnquiryType::cases());
        $product = in_array($type, [EnquiryType::Product, EnquiryType::Quote], true)
            ? Product::query()->inRandomOrder()->first()
            : null;
        $created = fake()->dateTimeBetween('-45 days');

        return [
            'reference' => 'SD-'.fake()->unique()->numerify('####-#####'),
            'type' => $type,
            'status' => fake()->randomElement([EnquiryStatus::New, EnquiryStatus::New, EnquiryStatus::InProgress, EnquiryStatus::Quoted, EnquiryStatus::Closed]),
            'name' => fake()->name(),
            'company' => fake()->optional(0.8)->company(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->optional(0.8)->e164PhoneNumber(),
            'country' => fake()->randomElement(['India', 'Bangladesh', 'Saudi Arabia', 'United Arab Emirates', 'Thailand', 'Singapore', 'United States', 'Hong Kong']),
            'product_id' => $product?->id,
            'product_name' => $product?->name,
            'quantity' => $product ? (string) fake()->numberBetween(1, 40) : null,
            'unit' => $product ? fake()->randomElement(['MT', 'containers', 'kg']) : null,
            'timeframe' => fake()->optional()->randomElement(['Immediately', 'Within 1 month', '1–3 months']),
            'preferred_time' => $type === EnquiryType::Callback ? fake()->randomElement(['Morning', 'Afternoon', 'Evening']) : null,
            'message' => fake()->paragraph(),
            'consent' => true,
            'created_at' => $created,
            'updated_at' => $created,
        ];
    }

    public function configure(): static
    {
        return $this->afterCreating(function (Enquiry $enquiry) {
            $enquiry->forceFill(['reference' => sprintf('SD-%s-%05d', $enquiry->created_at->format('ym'), $enquiry->id)])->saveQuietly();
        });
    }
}
