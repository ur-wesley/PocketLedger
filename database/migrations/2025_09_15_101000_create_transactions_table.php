<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void
  {
    Schema::create('transactions', function (Blueprint $table) {
      $table->id();
      $table->foreignId('account_id')->nullable()->constrained('accounts')->nullOnDelete();
      $table->bigInteger('amount_cents');
      $table->string('description');
      $table->date('date');
      $table->enum('recurring_interval', ['monthly', 'weekly', 'yearly'])->nullable();
      $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
      $table->foreignId('budget_id')->nullable()->constrained()->nullOnDelete();
      $table->foreignId('user_id')->constrained()->cascadeOnDelete();
      $table->timestamps();
      $table->index(['user_id', 'date']);
      $table->index(['account_id']);
      $table->index(['category_id']);
      $table->index(['budget_id']);
      $table->index(['recurring_interval']);
    });
  }
  public function down(): void
  {
    Schema::dropIfExists('transactions');
  }
};
