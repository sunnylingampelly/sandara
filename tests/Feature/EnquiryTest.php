<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Category;
use App\Models\Enquiry;
use App\Models\Product;
use App\Notifications\EnquiryReceivedConfirmation;
use App\Notifications\NewEnquiryReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EnquiryTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'type' => 'product',
            'name' => 'Priya Sharma',
            'email' => 'Priya@Example.com',
            'phone' => '+91 98765 43210',
            'company' => 'Sharma Traders',
            'country' => 'India',
            'quantity' => '20',
            'unit' => 'MT',
            'message' => 'Please quote CIF Chennai.',
            'consent' => true,
        ], $overrides);
    }

    public function test_product_enquiry_is_stored_and_notifications_are_sent(): void
    {
        Notification::fake();
        $sales = $this->user(Role::Sales);
        $editor = $this->user(Role::Editor);
        $product = Product::factory()->create(['name' => 'Dried Ginger']);

        $this->from('/products/'.$product->slug)
            ->post('/enquiries', $this->payload(['product_id' => $product->id]))
            ->assertRedirect('/products/'.$product->slug)
            ->assertSessionHas('enquiry.reference');

        $enquiry = Enquiry::query()->sole();
        $this->assertMatchesRegularExpression('/^SD-\d{4}-\d{5}$/', $enquiry->reference);
        $this->assertSame('priya@example.com', $enquiry->email);
        $this->assertSame('Dried Ginger', $enquiry->product_name);
        $this->assertSame('new', $enquiry->status->value);

        Notification::assertSentTo($sales, NewEnquiryReceived::class);
        Notification::assertNotSentTo($editor, NewEnquiryReceived::class);
        Notification::assertSentTo($enquiry, EnquiryReceivedConfirmation::class);
    }

    public function test_callback_requires_a_phone_number_and_consent(): void
    {
        $this->post('/enquiries', $this->payload(['type' => 'callback', 'phone' => '', 'consent' => false]))
            ->assertSessionHasErrors(['phone', 'consent']);

        $this->assertDatabaseCount('enquiries', 0);
    }

    public function test_contact_message_requires_a_message_and_valid_email(): void
    {
        $this->post('/enquiries', $this->payload(['type' => 'contact', 'message' => '', 'email' => 'not-an-email']))
            ->assertSessionHasErrors(['message', 'email']);
    }

    public function test_hidden_products_cannot_be_enquired_about(): void
    {
        $product = Product::factory()->hidden()->create();

        $this->post('/enquiries', $this->payload(['product_id' => $product->id]))->assertSessionHasErrors('product_id');
    }

    public function test_honeypot_submissions_look_successful_but_are_discarded(): void
    {
        Notification::fake();

        $this->post('/enquiries', $this->payload(['website' => 'http://spam.example']))
            ->assertSessionHas('enquiry', fn ($flash) => $flash['reference'] === null);

        $this->assertDatabaseCount('enquiries', 0);
        Notification::assertNothingSent();
    }

    public function test_enquiries_are_rate_limited_per_ip(): void
    {
        Notification::fake();
        Category::factory()->create();

        for ($i = 0; $i < 5; $i++) {
            $this->post('/enquiries', $this->payload(['email' => "buyer{$i}@example.com"]))->assertRedirect()->assertSessionHas('enquiry.reference');
        }
        $this->post('/enquiries', $this->payload())->assertStatus(429);
    }
}
