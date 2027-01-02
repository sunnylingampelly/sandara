<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Enquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_sent_to_the_login_page(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/products')->assertRedirect('/admin/login');
        $this->patchJson('/api/admin/enquiries/1/status', ['status' => 'closed'])->assertUnauthorized();
    }

    public function test_active_users_can_sign_in_and_out(): void
    {
        $user = $this->user(Role::Admin, ['email' => 'admin@example.com']);

        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => 'password'])->assertRedirect('/admin');
        $this->assertAuthenticatedAs($user);
        $this->assertNotNull($user->fresh()->last_login_at);

        $this->post('/admin/logout')->assertRedirect('/admin/login');
        $this->assertGuest();
    }

    public function test_users_can_change_their_own_email_and_password(): void
    {
        $user = $this->user(Role::SuperAdmin, ['email' => 'admin@example.com']);

        $this->actingAs($user)->patch('/admin/profile', ['name' => 'Site owner', 'email' => ' Owner@Example.com '])
            ->assertSessionHasNoErrors()->assertSessionHas('success');
        $this->assertSame('owner@example.com', $user->fresh()->email);

        $this->put('/admin/profile/password', ['current_password' => 'wrong', 'password' => 'Newpass2027', 'password_confirmation' => 'Newpass2027'])
            ->assertSessionHasErrors('current_password');
        $this->put('/admin/profile/password', ['current_password' => 'password', 'password' => 'short', 'password_confirmation' => 'short'])
            ->assertSessionHasErrors('password');
        $this->put('/admin/profile/password', ['current_password' => 'password', 'password' => 'Example2027pw', 'password_confirmation' => 'Example2027pw'])
            ->assertSessionHasNoErrors()->assertSessionHas('success');

        $this->post('/admin/logout');
        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => 'password'])->assertSessionHasErrors('email');
        $this->post('/admin/login', ['email' => 'owner@example.com', 'password' => 'password'])->assertSessionHasErrors('email');
        $this->post('/admin/login', ['email' => 'Owner@example.com', 'password' => 'Example2027pw'])->assertRedirect('/admin');
        $this->assertAuthenticatedAs($user);
    }

    public function test_super_admin_can_change_their_login_from_admin_users(): void
    {
        $user = $this->user(Role::SuperAdmin, ['email' => 'admin@example.com']);

        $this->actingAs($user)->put("/admin/users/{$user->id}", ['name' => 'Site owner', 'email' => 'owner2@example.com', 'role' => 'super_admin', 'is_active' => true, 'password' => 'Example2027pw'])
            ->assertSessionHasNoErrors();
        $this->put("/admin/users/{$user->id}", ['name' => 'Site owner', 'email' => 'owner2@example.com', 'role' => 'super_admin', 'is_active' => true, 'password' => ''])
            ->assertSessionHasNoErrors();

        $this->post('/admin/logout');
        $this->post('/admin/login', ['email' => 'owner2@example.com', 'password' => 'Example2027pw'])->assertRedirect('/admin');
    }

    public function test_wrong_passwords_and_inactive_accounts_are_rejected(): void
    {
        $this->user(Role::Admin, ['email' => 'admin@example.com']);
        $this->user(Role::Admin, ['email' => 'old@example.com', 'is_active' => false]);

        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->post('/admin/login', ['email' => 'old@example.com', 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_deactivated_users_are_signed_out_on_their_next_request(): void
    {
        $user = $this->user(Role::Admin);
        $this->actingAs($user);
        $user->update(['is_active' => false]);

        $this->get('/admin')->assertRedirect('/admin/login');
        $this->assertGuest();
    }

    public function test_roles_limit_what_each_user_can_open(): void
    {
        $editor = $this->user(Role::Editor);
        $sales = $this->user(Role::Sales);
        $admin = $this->user(Role::Admin);

        $this->actingAs($editor)->get('/admin/products')->assertOk();
        $this->actingAs($editor)->get('/admin/enquiries')->assertForbidden();
        $this->actingAs($editor)->get('/admin/settings')->assertForbidden();

        $this->actingAs($sales)->get('/admin/enquiries')->assertOk();
        $this->actingAs($sales)->get('/admin/products')->assertForbidden();
        $this->actingAs($sales)->post('/admin/products', ['name' => 'X'])->assertForbidden();

        $this->actingAs($admin)->get('/admin/settings')->assertOk();
        $this->actingAs($admin)->get('/admin/users')->assertForbidden();
    }

    public function test_dashboard_only_shows_sections_the_user_may_see(): void
    {
        Enquiry::factory()->count(3)->create();

        $this->actingAs($this->user(Role::Editor))->get('/admin')->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard')->where('enquiries', null)->has('content'));

        $this->actingAs($this->user(Role::Sales))->get('/admin')->assertInertia(fn (Assert $page) => $page
            ->where('content', null)->where('enquiries.open', fn ($n) => $n >= 0));
    }

    public function test_super_admin_manages_users_but_cannot_lock_themselves_out(): void
    {
        $super = $this->user(Role::SuperAdmin);
        $this->actingAs($super);

        $this->post('/admin/users', ['name' => 'New Editor', 'email' => 'NEW@example.com', 'role' => 'editor', 'is_active' => true, 'password' => 'Secret12345'])
            ->assertRedirect();
        $this->assertDatabaseHas('users', ['email' => 'new@example.com', 'role' => 'editor']);

        $this->put("/admin/users/{$super->id}", ['name' => $super->name, 'email' => $super->email, 'role' => 'editor', 'is_active' => false])
            ->assertSessionHasErrors(['role', 'is_active']);
        $this->delete("/admin/users/{$super->id}")->assertForbidden();
        $this->assertSame(Role::SuperAdmin, $super->fresh()->role);

        $other = User::query()->where('email', 'new@example.com')->first();
        $this->delete("/admin/users/{$other->id}")->assertRedirect('/admin/users');
        $this->assertModelMissing($other);
    }
}
