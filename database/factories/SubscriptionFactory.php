<?php

namespace Database\Factories;

use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subscription>
 */
class SubscriptionFactory extends Factory
{
    protected $model = Subscription::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'stripe_subscription_id' => 'sub_' . $this->faker->regexify('[A-Za-z0-9]{12}'),
            'status' => $this->faker->randomElement(['active', 'past_due', 'canceled']),
            'plan' => 'price_' . $this->faker->regexify('[A-Za-z0-9]{10}'),
            'valid_until' => $this->faker->dateTimeBetween('now', '+1 month')->format('Y-m-d'),
        ];
    }
}
