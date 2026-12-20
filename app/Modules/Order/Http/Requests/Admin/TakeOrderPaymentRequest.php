<?php

namespace App\Modules\Order\Http\Requests\Admin;

use App\Modules\Order\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * The take payment dialog: whole-yen amounts per method that must add up to the order total.
 */
class TakeOrderPaymentRequest extends FormRequest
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
                /** @var Order $order */
                $order = $this->route('order');
                $paid = (int) $this->input('cash') + (int) $this->input('card') + (int) $this->input('paypay');

                if ($paid !== (int) round((float) $order->total_amount)) {
                    $validator->errors()->add('cash', 'The amounts must add up to the order total.');
                }
            },
        ];
    }

    /**
     * @return array{cash: int, card: int, paypay: int}
     */
    public function amounts(): array
    {
        return [
            'cash' => (int) $this->validated('cash'),
            'card' => (int) $this->validated('card'),
            'paypay' => (int) $this->validated('paypay'),
        ];
    }
}
