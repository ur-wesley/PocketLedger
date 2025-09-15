<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TransactionUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => ['sometimes', 'numeric', 'not_in:0'],
            'description' => ['sometimes', 'string', 'max:255'],
            'date' => ['sometimes', 'date'],
            'recurring_interval' => ['nullable', 'in:monthly,weekly,yearly'],
            'budget_id' => ['sometimes', 'integer', 'exists:budgets,id'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'account_id' => ['sometimes', 'integer', 'exists:accounts,id'],
        ];
    }
}
