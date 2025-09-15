<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'amount_cents' => $this->amount_cents,
            'amount' => $this->amount,
            'description' => $this->description,
            'date' => $this->date?->toDateString(),
            'recurring_interval' => $this->recurring_interval,
            'category_id' => $this->category_id,
            'budget_id' => $this->budget_id,
        ];
    }
}
