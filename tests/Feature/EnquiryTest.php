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
            'product_name' => 'Turmeric finger',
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

    public function test_callback_requires_a_phone_number(): void
    {
        $this->post('/enquiries', $this->payload(['type' => 'callback', 'phone' => '']))
            ->assertSessionHasErrors(['phone']);

        $this->assertDatabaseCount('enquiries', 0);
    }

    public function test_sending_the_form_records_consent_without_a_checkbox(): void
    {
        Notification::fake();
        $product = Product::factory()->create();

        $this->post('/enquiries', $this->payload(['product_id' => $product->id, 'consent' => null]))->assertSessionHasNoErrors();

        $this->assertTrue(Enquiry::query()->sole()->consent);
    }

    public function test_contact_message_requires_a_message_and_valid_email(): void
    {
        $this->post('/enquiries', $this->payload(['type' => 'contact', 'message' => '', 'email' => 'not-an-email']))
            ->assertSessionHasErrors(['message', 'email']);
        $this->post('/enquiries', $this->payload(['type' => 'contact', 'message' => 'Hi']))
            ->assertSessionHasErrors(['message']);
    }

    public function test_quote_requires_a_product(): void
    {
        $this->post('/enquiries', $this->payload(['type' => 'quote', 'product_name' => '']))
            ->assertSessionHasErrors(['product_name']);
    }

    public function test_fields_are_validated_like_the_form_does(): void
    {
        $this->post('/enquiries', $this->payload([
            'name' => '12',
            'email' => 'buyer@example',
            'phone' => '+1 23',
            'quantity' => 'lots',
            'product_name' => '',
        ]))->assertSessionHasErrors(['name', 'email', 'phone', 'quantity', 'product_name']);

        $this->post('/enquiries', $this->payload(['phone' => '+852 1234 5678 9012 3456']))->assertSessionHasErrors('phone');
        $this->assertDatabaseCount('enquiries', 0);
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
