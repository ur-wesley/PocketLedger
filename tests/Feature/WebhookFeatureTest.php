<?php

use App\Models\User;
use App\Models\Subscription;

it('handles stripe subscription created webhook', function () {
    $user = User::factory()->create();
    $secret = 'whsec_test_123';
    putenv('STRIPE_WEBHOOK_SECRET=' . $secret);

    $event = [
        'id' => 'evt_1',
        'type' => 'customer.subscription.created',
        'data' => [
            'object' => [
                'id' => 'sub_test_1',
                'status' => 'active',
                'items' => [
                    'data' => [ [ 'price' => [ 'id' => 'price_123' ] ] ],
                ],
                'current_period_end' => time() + 86400,
                'metadata' => [ 'user_id' => (string) $user->id ],
            ],
        ],
    ];
    $payload = json_encode($event, JSON_UNESCAPED_SLASHES);
    $t = time();
    $sig = hash_hmac('sha256', $t . '.' . $payload, $secret);
    $headers = [ 'Stripe-Signature' => "t={$t},v1={$sig}" ];

    $res = $this->withHeaders($headers)->postJson('/api/v1/stripe/webhook', $event);
    $res->assertOk()->assertJsonPath('data.ok', true);

    $this->assertDatabaseHas('subscriptions', [
        'user_id' => $user->id,
        'stripe_subscription_id' => 'sub_test_1',
        'status' => 'active',
        'plan' => 'price_123',
    ]);
    $this->assertDatabaseHas('users', [ 'id' => $user->id, 'is_premium' => 1 ]);
});
