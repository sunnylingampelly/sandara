<?php

namespace Tests\Feature;

use App\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_saved_settings_appear_on_the_public_site(): void
    {
        Storage::fake('public');
        $this->actingAs($this->user(Role::Admin));

        $this->post('/admin/settings', [
            'whatsapp_number' => '+95 9 440 645 757',
            'primary_email' => 'sales@sandara.hk',
            'hero_title' => 'Trusted agro supply',
            'hero_image' => UploadedFile::fake()->image('hero.jpg', 1600, 900),
        ])->assertSessionHas('success');

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('site.whatsapp', '959440645757')
            ->where('site.email', 'sales@sandara.hk')
            ->where('hero.title', 'Trusted agro supply')
            ->where('hero.image', fn ($url) => str_contains($url, '/storage/media/settings/')));
    }

    public function test_invalid_settings_are_rejected(): void
    {
        $this->actingAs($this->user(Role::Admin));

        $this->post('/admin/settings', ['primary_email' => 'nope', 'facebook_url' => 'javascript:alert(1)', 'whatsapp_number' => 'call me'])
            ->assertSessionHasErrors(['primary_email', 'facebook_url', 'whatsapp_number']);
    }
}
