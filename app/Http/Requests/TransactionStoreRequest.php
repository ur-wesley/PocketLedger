<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TransactionStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => ['required', 'numeric', 'not_in:0'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'date' => ['required', 'date'],
            'recurring_interval' => ['sometimes', 'nullable', 'in:monthly,weekly,yearly'],
            'budget_id' => ['sometimes', 'nullable', 'integer', 'exists:budgets,id'],
            'category_id' => ['sometimes', 'nullable', 'integer', 'exists:categories,id'],
            'account_id' => ['required', 'integer', 'exists:accounts,id'],
        ];
    }
}
