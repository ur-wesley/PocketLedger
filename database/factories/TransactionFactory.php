<?php

namespace Database\Factories;

use App\Models\{Transaction, User, Budget, Category};
use Illuminate\Database\Eloquent\Factories\Factory;

class TransactionFactory extends Factory
{
    protected $model = Transaction::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'budget_id' => Budget::factory(),
            'category_id' => Category::factory(),
            'amount_cents' => $this->faker->numberBetween(-100000, 100000),
            'description' => $this->faker->words(3, true),
            'date' => $this->faker->date(),
            'recurring_interval' => null,
        ];
    }
}
