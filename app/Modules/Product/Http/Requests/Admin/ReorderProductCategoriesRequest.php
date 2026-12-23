<?php

namespace App\Modules\Product\Http\Requests\Admin;

use App\Modules\Product\Models\ProductCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderProductCategoriesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('reorder', ProductCategory::class) ?? false;
    }

    /**
     * The category ids in their new menu order.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'max:500'],
            'ids.*' => ['integer', 'distinct', Rule::exists('product_categories', 'id')->where('is_archive', false)],
        ];
    }
}
