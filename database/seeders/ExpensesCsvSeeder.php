<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Budget;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ExpensesCsvSeeder extends Seeder
{
    public function run(): void
    {
        $path = base_path('expenses.csv');
        if (!file_exists($path)) {
            $this->command?->warn('expenses.csv not found, skipping.');
            return;
        }

        $users = User::all();
        if ($users->isEmpty()) {
            $this->command?->error('No users found. Run DatabaseSeeder first.');
            return;
        }

        $rows = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if (!$rows || count($rows) < 2) {
            $this->command?->warn('expenses.csv has no data rows.');
            return;
        }


        array_shift($rows);


        $budgets = [];
        foreach ($users as $u) {
            $budgets[$u->id] = Budget::firstOrCreate([
                'title' => 'Imported CSV',
                'user_id' => $u->id,
            ], [
                'amount_limit_cents' => 0,
                'start_date' => '2024-01-01',
                'end_date' => '2024-12-31',
            ]);
        }

        $inserted = 0;
        DB::beginTransaction();
        try {
            foreach ($rows as $line) {

                $parts = str_getcsv($line, ';');
                if (count($parts) < 4) {
                    continue;
                }
                [$date, $description, $categoryName, $amountRaw] = $parts;


                $amountClean = trim(str_replace(['€', ' '], '', $amountRaw));

                $amountClean = str_replace('.', '', $amountClean);
                $amountClean = str_replace(',', '.', $amountClean);
                if (!is_numeric($amountClean)) {
                    continue;
                }
                $amountFloat = (float)$amountClean;

                $amountCents = (int) round($amountFloat * 100);


                foreach ($users as $u) {
                    $isIncome = str_contains(mb_strtolower($categoryName), 'einkommen') || $amountCents > 0;
                    $category = Category::firstOrCreate([
                        'name' => $categoryName,
                        'user_id' => $u->id,
                    ], [
                        'description' => null,
                        'is_income' => $isIncome,
                    ]);
                    Transaction::create([
                        'user_id' => $u->id,
                        'budget_id' => $budgets[$u->id]->id,
                        'category_id' => $category->id,
                        'account_id' => null,
                        'description' => mb_substr($description, 0, 255),
                        'amount_cents' => $amountCents,
                        'date' => $date,
                        'recurring_interval' => null,
                    ]);
                    $inserted++;
                }
            }
            DB::commit();
            $this->command?->info("Imported {$inserted} transactions from CSV (duplicated for each user).");
        } catch (\Throwable $e) {
            DB::rollBack();
            $this->command?->error('Import failed: ' . $e->getMessage());
        }
    }
}
