<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AdminUserSeeder::class,
            // Brands, offices, team, certificates, achievements, gallery and press releases start
            // empty: Sandara adds its own from the admin, and each section appears once it has content.
            CatalogSeeder::class,
            PageSeeder::class,
        ]);

        if (app()->environment('local')) {
            $this->call(DemoEnquirySeeder::class);
        }
    }
}
