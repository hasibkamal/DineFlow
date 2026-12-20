<?php

namespace App\Modules\User\Http\Requests\Frontend;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUserProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            // users table
            'name' => ['required', 'string', 'max:255'],

            // user_profiles table — email and phone are intentionally
            // excluded here: the user's own profile page cannot change them.
            'dob' => ['nullable', 'date'],
            'address' => ['nullable', 'string'],
            'photo' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:5120'],
        ];
    }
}
