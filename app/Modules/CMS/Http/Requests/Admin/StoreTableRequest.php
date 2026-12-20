<?php

namespace App\Modules\CMS\Http\Requests\Admin;

use App\Modules\CMS\Enums\TableStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;

class StoreTableRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Table numbers are stored trimmed and upper-cased, so 1a and 1A are the same table.
     */
    protected function prepareForValidation(): void
    {
        if (is_scalar($this->input('number'))) {
            $this->merge(['number' => strtoupper(trim((string) $this->input('number')))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'number' => ['required', 'string', 'max:20', 'regex:/^[A-Z0-9-]+$/', $this->uniqueNumberRule()],
            'status' => ['required', Rule::enum(TableStatus::class)],
            'is_archive' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'number.required' => 'Table number is required.',
            'number.unique' => 'A table with this number already exists.',
            'number.regex' => 'Use letters, digits and hyphens only, e.g. 12 or 1A.',
        ];
    }

    /**
     * Table numbers are unique among tables that are not deleted.
     */
    protected function uniqueNumberRule(): Unique
    {
        return Rule::unique('tables', 'number')->withoutTrashed();
    }
}
