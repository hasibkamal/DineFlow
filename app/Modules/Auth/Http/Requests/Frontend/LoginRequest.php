<?php

namespace App\Modules\Auth\Http\Requests\Frontend;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Fortify owns the /login HTTP route; LoginController::authenticate() is
 * invoked as a plain callback (see FortifyServiceProvider), so this request
 * is never resolved through routing and only supplies validation rules.
 */
class LoginRequest extends FormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ];
    }
}
