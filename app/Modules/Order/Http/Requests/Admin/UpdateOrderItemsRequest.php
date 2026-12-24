<?php

namespace App\Modules\Order\Http\Requests\Admin;

use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Edit order in the details panel: new quantities for the items of an open order. 0 removes an
 * item. Paid and cancelled orders keep their items, so their totals match their payments.
 */
class UpdateOrderItemsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Order $order */
        $order = $this->route('order');

        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.id' => ['required', 'integer', Rule::exists('order_items', 'id')->where('order_id', $order->id)->whereNull('deleted_at')],
            'items.*.quantity' => ['required', 'integer', 'min:0', 'max:999'],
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

                if (! in_array($order->order_status, OrderStatus::open(), true)) {
                    $validator->errors()->add('items', 'Only open orders can be edited.');
                }
            },
        ];
    }

    /**
     * @return array<int, int> Quantity keyed by order item id.
     */
    public function quantities(): array
    {
        return collect($this->validated('items'))
            ->mapWithKeys(fn (array $item): array => [(int) $item['id'] => (int) $item['quantity']])
            ->all();
    }
}
