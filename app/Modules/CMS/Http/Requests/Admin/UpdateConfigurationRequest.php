<?php

namespace App\Modules\CMS\Http\Requests\Admin;

use App\Modules\CMS\Enums\ConfigurationStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateConfigurationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            // General
            'restaurant_name' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],

            // Receipt
            'registration_number' => ['nullable', 'string', 'regex:/^T\d{13}$/'],
            'receipt_footer' => ['nullable', 'string', 'max:255'],
            'receipt_credit' => ['nullable', 'string', 'max:255'],

            // Tax included in prices, in percent
            'tax_dine_in' => ['nullable', 'integer', 'min:0', 'max:100'],
            'tax_takeout' => ['nullable', 'integer', 'min:0', 'max:100'],

            // Printing
            'paper_width' => ['nullable', 'integer', Rule::in([58, 80])],
            'auto_print_kitchen' => ['nullable', 'boolean'],
            'auto_print_receipt' => ['nullable', 'boolean'],
            'kitchen_prices' => ['nullable', 'boolean'],

            'status' => ['nullable', Rule::enum(ConfigurationStatus::class)],
            'is_archive' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'logo.image' => 'Logo must be a valid image.',
            'registration_number.regex' => 'Use T followed by 13 digits.',
        ];
    }
}
