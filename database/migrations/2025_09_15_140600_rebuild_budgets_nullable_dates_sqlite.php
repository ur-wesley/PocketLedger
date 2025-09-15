<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
  public function up(): void
  {

    if (!Schema::hasTable('budgets')) {
      return;
    }

    $columns = DB::select("PRAGMA table_info('budgets')");
    $needRebuild = false;
    foreach ($columns as $col) {
      if (in_array($col->name, ['start_date', 'end_date']) && $col->notnull == 1) {
        $needRebuild = true;
      }
    }
    if (!$needRebuild) {
      return;
    }

    Schema::create('budgets_tmp', function (Blueprint $table) {
      $table->id();
      $table->string('title');
      $table->bigInteger('amount_limit_cents')->default(0);
      $table->date('start_date')->nullable();
      $table->date('end_date')->nullable();
      $table->foreignId('user_id')->constrained()->cascadeOnDelete();
      $table->timestamps();
      $table->index(['user_id', 'start_date', 'end_date']);
    });


    DB::statement('INSERT INTO budgets_tmp (id,title,amount_limit_cents,start_date,end_date,user_id,created_at,updated_at) SELECT id,title,amount_limit_cents,start_date,end_date,user_id,created_at,updated_at FROM budgets');


    Schema::drop('budgets');
    Schema::rename('budgets_tmp', 'budgets');
  }

  public function down(): void {}
};
