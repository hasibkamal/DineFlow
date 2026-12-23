<?php

namespace App\Modules\Product\Http\Requests\Admin;

use App\Modules\Product\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderProductsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('reorder', Product::class) ?? false;
    }

    /**
     * A category and the ids of its products in their new menu order.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', Rule::exists('product_categories', 'id')->where('is_archive', false)],
            'ids' => ['required', 'array', 'max:500'],
            'ids.*' => [
                'integer',
                'distinct',
                Rule::exists('products', 'id')
                    ->where('category_id', $this->integer('category_id'))
                    ->where('is_archive', false),
            ],
        ];
    }
}
