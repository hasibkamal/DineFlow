<?php

namespace App\Modules\Order\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * The Add Uber sales dialog: one day's Uber total, as whole-yen amounts per payment method.
 */
class StoreUberSalesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Empty amounts count as 0.
     */
    protected function prepareForValidation(): void
    {
        $this->merge(collect(['cash', 'card', 'paypay'])
            ->mapWithKeys(fn (string $method) => [$method => $this->input($method) ?? 0])
            ->all());
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'cash' => ['required', 'integer', 'min:0', 'max:100000000'],
            'card' => ['required', 'integer', 'min:0', 'max:100000000'],
            'paypay' => ['required', 'integer', 'min:0', 'max:100000000'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isEmpty() && array_sum($this->amounts()) === 0) {
                    $validator->errors()->add('card', 'Enter at least one amount.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'date.before_or_equal' => 'The date cannot be in the future.',
        ];
    }

    /**
     * @return array{cash: int, card: int, paypay: int}
     */
    public function amounts(): array
    {
        return [
            'cash' => (int) $this->input('cash'),
            'card' => (int) $this->input('card'),
            'paypay' => (int) $this->input('paypay'),
        ];
    }
}
