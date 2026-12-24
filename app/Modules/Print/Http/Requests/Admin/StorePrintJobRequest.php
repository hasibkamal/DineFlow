<?php

namespace App\Modules\Print\Http\Requests\Admin;

use App\Modules\Order\Models\Order;
use App\Modules\Print\Enums\PrintKind;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Send a ticket to the printer: a kitchen ticket (the whole order or one round),
 * a guest bill, a receipt or a cancel ticket.
 */
class StorePrintJobRequest extends FormRequest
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
            'kind' => ['nullable', Rule::enum(PrintKind::class)],
            'round_id' => ['nullable', 'integer', Rule::exists('order_rounds', 'id')->where('order_id', $order->id)->whereNull('deleted_at')],
            'copies' => ['nullable', 'integer', 'min:1', 'max:9'],
        ];
    }
}
