<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void
  {
    Schema::create('expenses', function (Blueprint $table) {
      $table->id();
      $table->bigInteger('amount_cents');
      $table->string('description');
      $table->date('date');
      $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
      $table->foreignId('budget_id')->nullable()->constrained()->nullOnDelete();
      $table->foreignId('user_id')->constrained()->cascadeOnDelete();
      $table->timestamps();
      $table->index(['user_id', 'date']);
      $table->index(['category_id']);
      $table->index(['budget_id']);
    });
  }
  public function down(): void
  {
    Schema::dropIfExists('expenses');
  }
};
