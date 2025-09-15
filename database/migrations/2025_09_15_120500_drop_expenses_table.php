<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void
  {
    if (Schema::hasTable('expenses')) {
      Schema::drop('expenses');
    }
  }
  public function down(): void {}
};
