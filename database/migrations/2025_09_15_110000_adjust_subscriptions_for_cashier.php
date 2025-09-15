<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void
  {
    $this->ensureSubscriptionsTable();
    $this->ensureSubscriptionItemsTable();
  }

  private function ensureSubscriptionsTable(): void
  {
    if (Schema::hasTable('subscriptions')) {
      $this->upgradeExistingSubscriptionsTable();
      return;
    }
    Schema::create('subscriptions', function (Blueprint $table) {
      $table->id();
      $table->foreignId('user_id')->constrained()->cascadeOnDelete();
      $table->string('type');
      $table->string('stripe_id')->unique();
      $table->string('stripe_status')->index();
      $table->string('stripe_price')->nullable();
      $table->integer('quantity')->nullable();
      $table->timestamp('trial_ends_at')->nullable();
      $table->timestamp('ends_at')->nullable();
      $table->timestamps();
      $table->index(['user_id', 'stripe_status']);
    });
  }

  private function upgradeExistingSubscriptionsTable(): void
  {
    $this->renameLegacyColumns();
    $this->dropLegacyColumns();
    $this->addMissingCashierColumns();
  }

  private function renameLegacyColumns(): void
  {
    Schema::table('subscriptions', function (Blueprint $table) {
      if (Schema::hasColumn('subscriptions', 'stripe_subscription_id')) {
        $table->renameColumn('stripe_subscription_id', 'stripe_id');
      }
      if (Schema::hasColumn('subscriptions', 'status')) {
        $table->renameColumn('status', 'stripe_status');
      }
      if (Schema::hasColumn('subscriptions', 'plan')) {
        $table->renameColumn('plan', 'stripe_price');
      }
    });
  }

  private function dropLegacyColumns(): void
  {
    Schema::table('subscriptions', function (Blueprint $table) {
      if (Schema::hasColumn('subscriptions', 'valid_until')) {
        $table->dropColumn('valid_until');
      }
    });
  }

  private function addMissingCashierColumns(): void
  {
    Schema::table('subscriptions', function (Blueprint $table) {
      if (!Schema::hasColumn('subscriptions', 'type') && !Schema::hasColumn('subscriptions', 'name')) {
        $table->string('type')->default('default')->after('user_id');
      }
      if (!Schema::hasColumn('subscriptions', 'quantity')) {
        $table->integer('quantity')->nullable();
      }
      if (!Schema::hasColumn('subscriptions', 'trial_ends_at')) {
        $table->timestamp('trial_ends_at')->nullable();
      }
      if (!Schema::hasColumn('subscriptions', 'ends_at')) {
        $table->timestamp('ends_at')->nullable();
      }
    });
  }

  private function ensureSubscriptionItemsTable(): void
  {
    if (Schema::hasTable('subscription_items')) {
      return;
    }
    Schema::create('subscription_items', function (Blueprint $table) {
      $table->id();
      $table->foreignId('subscription_id')->constrained('subscriptions')->cascadeOnDelete();
      $table->string('stripe_id')->unique();
      $table->string('stripe_product');
      $table->string('stripe_price');
      $table->integer('quantity');
      $table->timestamps();
      $table->index(['subscription_id', 'stripe_price']);
    });
  }

  public function down(): void
  {
    Schema::dropIfExists('subscription_items');
    Schema::dropIfExists('subscriptions');
  }
};
