<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

return new class extends Migration {
  public function up(): void
  {
    Schema::table('budgets', function (Blueprint $table) {
      $table->date('start_date')->nullable()->change();
      $table->date('end_date')->nullable()->change();
    });
  }
  public function down(): void
  {
    Schema::table('budgets', function (Blueprint $table) {
      $table->date('start_date')->nullable(false)->change();
      $table->date('end_date')->nullable(false)->change();
    });
  }
};
