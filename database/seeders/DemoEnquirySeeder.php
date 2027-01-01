<?php

namespace Database\Seeders;

use App\Models\Enquiry;
use Illuminate\Database\Seeder;

/** Sample enquiries for local development only (never runs in production). */
class DemoEnquirySeeder extends Seeder
{
    public function run(): void
    {
        if (Enquiry::query()->exists()) {
            return;
        }
        Enquiry::factory()->count(36)->create();
    }
}
