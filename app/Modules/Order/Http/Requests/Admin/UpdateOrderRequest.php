<?php

namespace App\Modules\Order\Http\Requests\Admin;

use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\PaymentMethod;
use App\Modules\Order\Enums\PaymentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Normalize empty strings to null so nullable rules work correctly.
     */
    protected function prepareForValidation(): void
    {
        $merge = [];
        foreach (['table_number', 'payment_method', 'paid_amount', 'card_amount', 'cash_amount', 'paypay_amount'] as $field) {
            if ($this->has($field) && $this->input($field) === '') {
                $merge[$field] = null;
            }
        }

        if ($merge !== []) {
            $this->merge($merge);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $amount = ['nullable', 'numeric', 'min:0', 'max:9999999999.99'];

        return [
            'order_status' => ['required', Rule::enum(OrderStatus::class)],
            'payment_status' => ['required', Rule::enum(PaymentStatus::class)],
            'table_number' => ['nullable', 'string', 'max:50'],
            'payment_method' => ['nullable', Rule::in(PaymentMethod::values())],
            'paid_amount' => $amount,
            'card_amount' => $amount,
            'cash_amount' => $amount,
            'paypay_amount' => $amount,
        ];
    }
}
