<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('auth/register', [\App\Http\Controllers\AuthController::class, 'register']);
    Route::post('auth/login', [\App\Http\Controllers\AuthController::class, 'login']);
    Route::post('auth/logout', [\App\Http\Controllers\AuthController::class, 'logout'])->middleware('auth:sanctum');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('users/me', [\App\Http\Controllers\MeController::class, 'show']);
        Route::patch('users/me', [\App\Http\Controllers\MeController::class, 'update']);

        Route::get('categories', [\App\Http\Controllers\CategoryController::class, 'index']);
        Route::post('categories', [\App\Http\Controllers\CategoryController::class, 'store']);
        Route::patch('categories/{id}', [\App\Http\Controllers\CategoryController::class, 'update']);
        Route::delete('categories/{id}', [\App\Http\Controllers\CategoryController::class, 'destroy']);

        Route::get('budgets', [\App\Http\Controllers\BudgetController::class, 'index']);
        Route::post('budgets', [\App\Http\Controllers\BudgetController::class, 'store']);
        Route::get('budgets/{id}', [\App\Http\Controllers\BudgetController::class, 'show']);
        Route::patch('budgets/{id}', [\App\Http\Controllers\BudgetController::class, 'update']);
        Route::delete('budgets/{id}', [\App\Http\Controllers\BudgetController::class, 'destroy']);

        Route::get('accounts', [\App\Http\Controllers\AccountController::class, 'index']);
        Route::post('accounts', [\App\Http\Controllers\AccountController::class, 'store']);
        Route::patch('accounts/{id}', [\App\Http\Controllers\AccountController::class, 'update']);
        Route::delete('accounts/{id}', [\App\Http\Controllers\AccountController::class, 'destroy']);

        Route::get('transactions', [\App\Http\Controllers\TransactionController::class, 'index']);
        Route::post('transactions', [\App\Http\Controllers\TransactionController::class, 'store']);
        Route::patch('transactions/{id}', [\App\Http\Controllers\TransactionController::class, 'update']);
        Route::delete('transactions/{id}', [\App\Http\Controllers\TransactionController::class, 'destroy']);

        Route::prefix('statistics')->group(function () {
            Route::get('overview', [\App\Http\Controllers\StatisticsController::class, 'overview']);
            Route::get('categories', [\App\Http\Controllers\StatisticsController::class, 'byCategory']);
            Route::get('trends', [\App\Http\Controllers\StatisticsController::class, 'trends']);
        });
        Route::get('export/transactions', [\App\Http\Controllers\ExportController::class, 'transactions']);

        Route::post('subscriptions/create', [\App\Http\Controllers\SubscriptionController::class, 'create']);
        Route::get('subscriptions/status', [\App\Http\Controllers\SubscriptionController::class, 'status']);
        Route::post('subscriptions/cancel', [\App\Http\Controllers\SubscriptionController::class, 'cancel']);
        Route::get('subscriptions/portal', [\App\Http\Controllers\SubscriptionController::class, 'portal']);

        Route::get('admin/users', [\App\Http\Controllers\AdminController::class, 'users']);
    });

    Route::post('stripe/webhook', \App\Http\Controllers\CashierWebhookController::class);

    Route::get('demo/budgets', [\App\Http\Controllers\DemoController::class, 'budgets']);
    Route::post('demo/transactions', [\App\Http\Controllers\DemoController::class, 'createTransaction']);
});
