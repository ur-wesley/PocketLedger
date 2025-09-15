<?php

use App\Models\User;

it('CRUD categories', function () {
    $user = User::factory()->create();
    $token = $user->createToken('api')->plainTextToken;

    // create
    $create = $this->withToken($token)->postJson('/api/v1/categories', ['name' => 'Food']);
    $create->assertCreated();
    $id = $create->json('data.id');

    // list
    $list = $this->withToken($token)->getJson('/api/v1/categories');
    $list->assertOk()->assertJsonStructure(['data', 'meta', 'links']);

    // update
    $update = $this->withToken($token)->patchJson("/api/v1/categories/{$id}", ['description' => 'Meals']);
    $update->assertOk()->assertJsonPath('data.description', 'Meals');

    // delete
    $del = $this->withToken($token)->deleteJson("/api/v1/categories/{$id}");
    $del->assertOk()->assertJsonPath('data.ok', true);
});
