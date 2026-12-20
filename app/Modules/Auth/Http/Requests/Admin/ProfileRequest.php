<?php

namespace App\Modules\Auth\Http\Requests\Admin;

use App\Modules\Auth\DTOs\ProfileDTO;
use App\Modules\Auth\Traits\ProfileValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileRequest extends FormRequest
{
    use ProfileValidationRules;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => $this->nameRules(),
            'designation' => ['nullable', 'string', 'max:255'],
            'alternative_email' => ['nullable', 'email', 'max:255'],
            'alternative_phone' => ['nullable', 'string', 'max:255'],
            'dob' => ['nullable', 'date'],
            'blood_group' => ['nullable', 'string', Rule::in(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])],
            'address' => ['nullable', 'string'],
            'post_code' => ['nullable', 'string', 'max:20'],
        ];
    }

    public function toDto(): ProfileDTO
    {
        return ProfileDTO::fromArray($this->validated());
    }
}
