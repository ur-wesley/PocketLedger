<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void
  {
    Schema::create('budgets', function (Blueprint $table) {
      $table->id();
      $table->string('title');
      $table->bigInteger('amount_limit_cents')->default(0);
      $table->date('start_date');
      $table->date('end_date');
      $table->foreignId('user_id')->constrained()->cascadeOnDelete();
      $table->timestamps();
      $table->index(['user_id', 'start_date', 'end_date']);
    });
  }
  public function down(): void
  {
    Schema::dropIfExists('budgets');
  }
};
