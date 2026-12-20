<?php

namespace App\Modules\Order\Http\Requests\Admin;

use App\Modules\Order\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Edit order in the details panel: new quantities for the order's items. 0 removes an item.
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
     * @return array<int, int> Quantity keyed by order item id.
     */
    public function quantities(): array
    {
        return collect($this->validated('items'))
            ->mapWithKeys(fn (array $item): array => [(int) $item['id'] => (int) $item['quantity']])
            ->all();
    }
}
