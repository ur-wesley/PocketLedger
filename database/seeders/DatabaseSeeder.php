<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        $basic = User::factory()->create([
            'name' => 'Basic User',
            'email' => 'basic@example.com',
            'is_premium' => false,
        ]);
        $pro = User::factory()->create([
            'name' => 'Pro User',
            'email' => 'pro@example.com',
            'is_premium' => true,
        ]);

        $admin = User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'role' => 'admin',
            'is_premium' => true,
        ]);


        Account::firstOrCreate(
            ['name' => 'Main', 'user_id' => $basic->id],
            ['currency' => 'EUR']
        );
        Account::create(['name' => 'Checking', 'currency' => 'EUR', 'user_id' => $pro->id]);
        Account::create(['name' => 'Savings', 'currency' => 'EUR', 'user_id' => $pro->id]);


        $cats = [
            ['Groceries', false],
            ['Rent', false],
            ['Salary', true],
            ['Freelance', true],
        ];
        foreach ($cats as [$name, $inc]) {
            Category::firstOrCreate(['name' => $name, 'user_id' => $pro->id], ['is_income' => $inc]);
            Category::firstOrCreate(['name' => $name, 'user_id' => $basic->id], ['is_income' => $inc]);
            Category::firstOrCreate(['name' => $name, 'user_id' => $admin->id], ['is_income' => $inc]);
        }


        Budget::create([
            'title' => 'Holiday 2025',
            'amount_limit_cents' => 500000,
            'start_date' => '2025-06-01',
            'end_date' => '2025-08-31',
            'user_id' => $pro->id,
        ]);


        Account::firstOrCreate(['name' => 'Admin Main', 'user_id' => $admin->id], ['currency' => 'EUR']);

        $this->call(TransactionsCsvSeeder::class);
    }
}
