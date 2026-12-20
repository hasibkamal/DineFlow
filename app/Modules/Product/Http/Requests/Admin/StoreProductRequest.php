<?php

namespace App\Modules\Product\Http\Requests\Admin;

use App\Modules\Product\Enums\ProductStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * The admin product form: photo, names, tax-included price in whole yen,
 * category, menu position and whether it shows on the staff menu.
 */
class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Turn the form's empty strings into nulls so the optional fields validate.
     */
    protected function prepareForValidation(): void
    {
        $this->merge(collect(['name_ja', 'sort_order'])
            ->filter(fn (string $field) => $this->input($field) === '')
            ->mapWithKeys(fn (string $field) => [$field => null])
            ->all());
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:product_categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'name_ja' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'status' => ['required', Rule::enum(ProductStatus::class)],
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:2048'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'price.integer' => 'Enter the price in whole yen.',
            'image.mimes' => 'The photo must be a JPEG, PNG, GIF or WEBP file.',
            'image.max' => 'The photo must not be larger than 2 MB.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'category_id' => 'category',
            'name' => 'name',
            'name_ja' => 'Japanese name',
            'price' => 'price',
            'sort_order' => 'menu position',
            'status' => 'menu visibility',
            'image' => 'photo',
        ];
    }
}
