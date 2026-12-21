<?php

namespace App\Modules\Report\Http\Requests\Admin;

use App\Modules\Report\Enums\CashDenomination;
use Illuminate\Foundation\Http\FormRequest;

class StoreDailyCloseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('closeDay') ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $rules = [
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'opening_cash' => ['required', 'integer', 'min:0', 'max:100000000'],
            'counts' => ['required', 'array'],
            'note' => ['nullable', 'string', 'max:80'],
        ];

        foreach (CashDenomination::values() as $denomination) {
            $rules["counts.{$denomination}"] = ['nullable', 'integer', 'min:0', 'max:100000'];
        }

        return $rules;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'date.before_or_equal' => 'You can only close today or an earlier day.',
        ];
    }

    /**
     * Stop a close with nothing counted: the design only saves once cash is counted.
     */
    public function after(): array
    {
        return [
            function ($validator): void {
                $counted = collect((array) $this->input('counts'))
                    ->sum(fn ($count, $denomination): int => (int) $denomination * max(0, (int) $count));

                if ($counted <= 0) {
                    $validator->errors()->add('counts', 'Count the cash in the drawer first.');
                }
            },
        ];
    }
}
