<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@sandara.test');
        $password = env('ADMIN_PASSWORD');
        $generated = false;

        if (blank($password)) {
            $password = app()->environment('local', 'testing') ? 'Sandara2027' : Str::password(16);
            $generated = ! app()->environment('local', 'testing');
        }

        $user = User::query()->firstOrCreate(['email' => $email], [
            'name' => 'Site administrator',
            'password' => $password,
            'role' => Role::SuperAdmin,
            'is_active' => true,
        ]);

        if ($user->wasRecentlyCreated && $this->command) {
            $this->command->info("Super admin created: {$email}".($generated ? " / password: {$password} (change it after first sign-in)" : ''));
        }

        if (app()->environment('local')) {
            User::query()->firstOrCreate(['email' => 'editor@sandara.test'], ['name' => 'Content editor', 'password' => 'Sandara2027', 'role' => Role::Editor]);
            User::query()->firstOrCreate(['email' => 'sales@sandara.test'], ['name' => 'Sales team', 'password' => 'Sandara2027', 'role' => Role::Sales]);
        }
    }
}
