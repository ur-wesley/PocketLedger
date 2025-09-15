<?php

use App\Models\User;

it('registers a user and returns token', function () {
    $payload = [
        'name' => 'Test User',
        'email' => 'user@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ];
    $res = $this->postJson('/api/v1/auth/register', $payload);
    $res->assertCreated()->assertJsonStructure(['data' => ['token', 'user' => ['id','name','email','role']]]);
});

it('logs in with valid credentials', function () {
    $user = User::factory()->create(['password' => bcrypt('secret123')]);
    $res = $this->postJson('/api/v1/auth/login', ['email' => $user->email, 'password' => 'secret123']);
    $res->assertOk()->assertJsonStructure(['data' => ['token']]);
});

it('rejects invalid login', function () {
    $user = User::factory()->create(['password' => bcrypt('pw')]);
    $res = $this->postJson('/api/v1/auth/login', ['email' => $user->email, 'password' => 'wrong']);
    $res->assertUnauthorized();
});

it('logs out', function () {
    $user = User::factory()->create();
    $token = $user->createToken('api')->plainTextToken;
    $res = $this->withToken($token)->postJson('/api/v1/auth/logout');
    $res->assertOk()->assertJsonPath('data.ok', true);
});
