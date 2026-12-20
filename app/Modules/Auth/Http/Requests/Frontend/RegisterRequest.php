<?php

namespace App\Modules\Auth\Http\Requests\Frontend;

use App\Modules\Auth\Traits\PasswordValidationRules;
use App\Modules\Auth\Traits\ProfileValidationRules;
use App\Modules\User\Enums\UserType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Fortify owns the /register HTTP route; RegisterController::create() is
 * bound as the CreatesNewUsers implementation (see FortifyServiceProvider),
 * so this request is never resolved through routing and only supplies
 * validation rules. Self-registration creates customer accounts only: the
 * Company and Vendor modules have been removed.
 */
class RegisterRequest extends FormRequest
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'phone' => ['required', 'string', 'max:50', Rule::unique('users', 'phone')],
            'type' => ['nullable', 'string', Rule::in([UserType::Customer->value])],
        ];
    }
}
