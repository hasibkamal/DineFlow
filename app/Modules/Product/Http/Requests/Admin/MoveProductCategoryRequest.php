<?php

namespace App\Modules\Product\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class MoveProductCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'direction' => ['required', 'in:up,down'],
        ];
    }
}
