<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => env('SEED_ADMIN_EMAIL', 'admin@bahari.com')],
            [
                'name' => 'System Admin',
                'password' => env('SEED_ADMIN_PASSWORD', 'password'),
                'role' => 'ADMIN',
                'points' => 0,
            ]
        );
    }
}
