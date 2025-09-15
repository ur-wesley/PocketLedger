<?php

use App\Models\{Budget, Transaction};

test('budget amount_limit accessor formats cents', function () {
    $b = new Budget(['amount_limit_cents' => 123456]);
    expect($b->amount_limit)->toBe('1234.56');
});

test('transaction amount accessor formats cents', function () {
    $e = new Transaction(['amount_cents' => 999]);
    expect($e->amount)->toBe('9.99');
});
