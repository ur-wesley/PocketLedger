<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\Account;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TransactionsCsvSeeder extends Seeder
{
  public function run(): void
  {
    $path = base_path('expenses.csv');
    if (!file_exists($path)) {
      $this->command?->warn('expenses.csv not found, skipping.');
      return;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $noData = (!$lines || count($lines) < 2);


    $parsed = [];
    $minDate = null;
    $maxDate = null;
    if (!$noData) {
      array_shift($lines);
      foreach ($lines as $line) {
        $parts = str_getcsv($line, ';');
        if (count($parts) < 4) {
          continue;
        }
        [$date, $description, $categoryName, $amountRaw] = $parts;
        $date = trim($date);
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
          continue;
        }
        $minDate = $minDate ? min($minDate, $date) : $date;
        $maxDate = $maxDate ? max($maxDate, $date) : $date;
        $parsed[] = [$date, $description, $categoryName, $amountRaw];
      }
    }
    if ($noData || empty($parsed)) {
      $this->command?->warn('expenses.csv has no data rows.');
      return;
    }

    $users = User::all();
    if ($users->isEmpty()) {
      $this->command?->warn('No users present, skipping transactions import.');
      return;
    }

    $totalInserted = 0;
    foreach ($users as $user) {
      $budget = Budget::firstOrCreate([
        'title' => 'Imported CSV',
        'user_id' => $user->id,
      ], [
        'amount_limit_cents' => 0,
        'start_date' => $minDate,
        'end_date' => $maxDate,
      ]);


      $checking = Account::firstOrCreate([
        'user_id' => $user->id,
        'name' => 'Checking',
      ], [
        'currency' => 'EUR',
      ]);
      $savings = Account::firstOrCreate([
        'user_id' => $user->id,
        'name' => 'Savings',
      ], [
        'currency' => 'EUR',
      ]);

      $savingsAssigned = 0;

      DB::beginTransaction();
      try {
        $inserted = 0;
        foreach ($parsed as [$date, $description, $categoryName, $amountRaw]) {

          $amountClean = trim(str_replace(['€', ' '], '', $amountRaw));
          $amountClean = str_replace('.', '', $amountClean);
          $amountClean = str_replace(',', '.', $amountClean);
          if (!is_numeric($amountClean)) {
            continue;
          }
          $amountFloat = (float) $amountClean;
          $amountCents = (int) round($amountFloat * 100);

          $isIncome = $amountCents > 0 || str_contains(mb_strtolower($categoryName), 'einkommen');
          $category = Category::firstOrCreate([
            'name' => $categoryName,
            'user_id' => $user->id,
          ], [
            'description' => null,
            'is_income' => $isIncome,
          ]);


          $accountId = ($savingsAssigned < 2) ? $savings->id : $checking->id;
          if ($savingsAssigned < 2) {
            $savingsAssigned++;
          }

          Transaction::create([
            'user_id' => $user->id,
            'budget_id' => $budget->id,
            'category_id' => $category->id,
            'account_id' => $accountId,
            'description' => mb_substr($description, 0, 255),
            'amount_cents' => $amountCents,
            'date' => $date,
            'recurring_interval' => null,
          ]);
          $inserted++;
        }
        DB::commit();
        $totalInserted += $inserted;
        $this->command?->info("Imported {$inserted} transactions for user {$user->email}.");
      } catch (\Throwable $e) {
        DB::rollBack();
        $this->command?->error('Import failed for user ' . $user->email . ': ' . $e->getMessage());
      }
    }
    $this->command?->info("Imported total {$totalInserted} transactions from CSV for all users.");
  }
}
