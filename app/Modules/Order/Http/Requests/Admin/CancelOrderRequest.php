<?php

namespace App\Modules\Order\Http\Requests\Admin;

use App\Modules\Order\Enums\CancelReason;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * The cancel order dialog: one of the reason chips.
 */
class CancelOrderRequest extends FormRequest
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
        return [
            'reason' => ['required', Rule::in(CancelReason::values())],
        ];
    }
}
