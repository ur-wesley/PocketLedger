<?php

use App\Models\{User, Subscription};
use Illuminate\Support\Facades\App;
use Stripe\StripeClient;

class FakeStripeClient extends StripeClient
{
    public object $checkout;
    public object $subscriptions;
    public function __construct()
    { /* test double */
    }
}

it('creates a checkout session', function () {
    $user = User::factory()->create();
    $token = $user->createToken('api')->plainTextToken;

    $fake = new FakeStripeClient();
    $fake->checkout = new class {
        public $sessions;
        public function __construct()
        {
            $this->sessions = new class {
                public function create()
                {
                    return (object) ['id' => 'cs_test_123', 'url' => 'https://stripe.test/checkout'];
                }
            };
        }
    };
    $fake->subscriptions = new class {
        public function cancel($id)
        {
            return (object) ['id' => $id];
        }
    };

    app()->bind(StripeClient::class, fn() => $fake);

    config()->set('services.stripe.secret', 'sk_test_dummy');
    putenv('STRIPE_PRICE_BASIC_MONTHLY=price_123');
    putenv('FRONTEND_URL=https://app.example.com');

    $res = $this->withToken($token)->postJson('/api/v1/subscriptions/create', ['plan' => 'basic_monthly']);
    $res->assertOk()->assertJsonPath('data.id', 'cs_test_123');
});

it('returns subscription status and cancels', function () {
    $user = User::factory()->create();
    $token = $user->createToken('api')->plainTextToken;
    Subscription::factory()->for($user)->create([
        'stripe_subscription_id' => 'sub_123',
        'status' => 'active',
    ]);

    $fake = new FakeStripeClient();
    $fake->subscriptions = new class {
        public function cancel($id)
        {
            return (object) ['id' => $id];
        }
    };
    app()->bind(StripeClient::class, fn() => $fake);

    $status = $this->withToken($token)->getJson('/api/v1/subscriptions/status');
    $status->assertOk()->assertJsonPath('data.status', 'active');

    $cancel = $this->withToken($token)->postJson('/api/v1/subscriptions/cancel');
    $cancel->assertOk()->assertJsonPath('data.status', 'canceled');
});
