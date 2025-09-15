<?php

use App\Models\User;

it('returns current user profile', function () {
    $user = User::factory()->create();
    $token = $user->createToken('api')->plainTextToken;
    $res = $this->withToken($token)->getJson('/api/v1/users/me');
    $res->assertOk()->assertJsonPath('data.email', $user->email);
});

it('updates current user name', function () {
    $user = User::factory()->create(['name' => 'Old']);
    $token = $user->createToken('api')->plainTextToken;
    $res = $this->withToken($token)->patchJson('/api/v1/users/me', ['name' => 'New Name']);
    $res->assertOk()->assertJsonPath('data.name', 'New Name');
});
