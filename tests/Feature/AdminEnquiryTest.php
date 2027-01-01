<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Enquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminEnquiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_sales_can_filter_and_open_enquiries(): void
    {
        $this->actingAs($this->user(Role::Sales));
        Enquiry::factory()->count(3)->create(['status' => 'closed']);
        $target = Enquiry::factory()->create(['status' => 'new', 'name' => 'Ahmed Al-Harbi']);

        $this->get('/admin/enquiries?status=new&search=Harbi')->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Enquiries/Index')->where('enquiries.total', 1)->where('enquiries.data.0.id', $target->id));

        $this->get("/admin/enquiries/{$target->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Enquiries/Show')->where('enquiry.name', 'Ahmed Al-Harbi')->where('canDelete', false));
    }

    public function test_status_and_assignment_changes_are_logged_as_notes(): void
    {
        $sales = $this->user(Role::Sales, ['name' => 'Aye Myat']);
        $this->actingAs($sales);
        $enquiry = Enquiry::factory()->create(['status' => 'new']);

        $this->patch("/admin/enquiries/{$enquiry->id}", ['status' => 'quoted', 'assigned_to' => $sales->id])->assertSessionHas('success');

        $enquiry->refresh();
        $this->assertSame('quoted', $enquiry->status->value);
        $this->assertNotNull($enquiry->responded_at);
        $this->assertSame(['Assigned to Aye Myat.', 'Status changed from New to Quoted.'], $enquiry->notes()->orderByDesc('id')->pluck('body')->all());
    }

    public function test_inline_status_endpoint_returns_json(): void
    {
        $this->actingAs($this->user(Role::Sales));
        $enquiry = Enquiry::factory()->create(['status' => 'new']);

        $this->patchJson("/api/admin/enquiries/{$enquiry->id}/status", ['status' => 'in_progress'])
            ->assertOk()->assertExactJson(['status' => 'in_progress', 'statusLabel' => 'In progress']);
        $this->patchJson("/api/admin/enquiries/{$enquiry->id}/status", ['status' => 'bogus'])->assertUnprocessable();
    }

    public function test_editors_cannot_use_the_enquiry_json_endpoint(): void
    {
        $this->actingAs($this->user(Role::Editor));
        $enquiry = Enquiry::factory()->create();

        $this->patchJson("/api/admin/enquiries/{$enquiry->id}/status", ['status' => 'closed'])->assertForbidden();
    }

    public function test_csv_export_neutralises_spreadsheet_formulas(): void
    {
        $this->actingAs($this->user(Role::Sales));
        Enquiry::factory()->create(['name' => '=HYPERLINK("http://evil")', 'company' => 'Safe Co']);

        $csv = $this->get('/admin/enquiries/export')->assertOk()->streamedContent();

        $this->assertStringContainsString("'=HYPERLINK", $csv);
        $this->assertStringContainsString('Safe Co', $csv);
    }

    public function test_only_admins_can_delete_enquiries(): void
    {
        $enquiry = Enquiry::factory()->create();

        $this->actingAs($this->user(Role::Sales))->delete("/admin/enquiries/{$enquiry->id}")->assertForbidden();
        $this->actingAs($this->user(Role::Admin))->delete("/admin/enquiries/{$enquiry->id}")->assertRedirect('/admin/enquiries');
        $this->assertSoftDeleted($enquiry);
    }
}
