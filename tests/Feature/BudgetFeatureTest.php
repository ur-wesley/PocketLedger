<?php

use App\Models\User;

function authToken($user)
{
    return $user->createToken('api')->plainTextToken;
}

it('CRUD budgets', function () {
    $user = User::factory()->create();
    $token = authToken($user);

    // create
    $payload = [
        'title' => 'Q4 Budget',
        'amount' => 1234.56,
        'start_date' => '2025-10-01',
        'end_date' => '2025-12-31',
    ];
    $create = $this->withToken($token)->postJson('/api/v1/budgets', $payload);
    $create->assertCreated()->assertJsonPath('data.amount_limit', '1234.56');
    $id = $create->json('data.id');

    // list
    $list = $this->withToken($token)->getJson('/api/v1/budgets');
    $list->assertOk()->assertJsonStructure(['data', 'meta', 'links']);

    // show
    $show = $this->withToken($token)->getJson("/api/v1/budgets/{$id}");
    $show->assertOk()->assertJsonPath('data.title', 'Q4 Budget');

    // update
    $upd = $this->withToken($token)->patchJson("/api/v1/budgets/{$id}", ['amount' => 200]);
    $upd->assertOk()->assertJsonPath('data.amount_limit', '200.00');

    // delete
    $del = $this->withToken($token)->deleteJson("/api/v1/budgets/{$id}");
    $del->assertOk()->assertJsonPath('data.ok', true);
});
