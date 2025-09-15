<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryUpdateRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = (int) $this->route('id');
        return [
            'name' => ['sometimes', 'string', 'max:255', Rule::unique('categories')->ignore($id)->where(fn ($q) => $q->where('user_id', $this->user()->id))],
            'description' => ['nullable', 'string'],
        ];
    }
}
