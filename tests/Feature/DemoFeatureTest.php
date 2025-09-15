<?php

it('returns demo budgets and creates demo transaction', function () {
    $budgets = $this->getJson('/api/v1/demo/budgets');
    $budgets->assertOk()->assertJsonStructure(['data']);

    $expense = $this->postJson('/api/v1/demo/transactions', [
        'amount' => 12.34,
        'description' => 'Demo',
        'date' => '2025-09-01',
    ]);
    $expense->assertCreated()->assertJsonPath('data.amount_cents', 1234);
});
