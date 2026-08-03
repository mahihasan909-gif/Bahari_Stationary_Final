<?php

namespace Database\Seeders;

use App\Models\Coupon;
use Illuminate\Database\Seeder;

class CouponSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Coupon::firstOrCreate(['code' => 'WELCOME10'], ['discount_type' => 'PERCENT', 'value' => 10]);
        Coupon::firstOrCreate(['code' => 'TEACHER20'], ['discount_type' => 'FIXED', 'value' => 20]);
    }
}
