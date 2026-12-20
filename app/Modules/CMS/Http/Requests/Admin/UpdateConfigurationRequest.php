<?php

namespace App\Modules\CMS\Http\Requests\Admin;

use App\Modules\CMS\Enums\ConfigurationStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateConfigurationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            // General
            'name' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'favicon' => ['nullable', 'image', 'mimes:ico,png,svg', 'max:512'],
            'website' => ['nullable', 'url', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:500'],
            'copyright' => ['nullable', 'string', 'max:255'],

            // Social
            'facebook' => ['nullable', 'url', 'max:255'],
            'youtube' => ['nullable', 'url', 'max:255'],
            'twitter' => ['nullable', 'url', 'max:255'],
            'instagram' => ['nullable', 'url', 'max:255'],
            'linkedin' => ['nullable', 'url', 'max:255'],
            'pinterest' => ['nullable', 'url', 'max:255'],
            'google_plus' => ['nullable', 'url', 'max:255'],

            'status' => ['nullable', Rule::enum(ConfigurationStatus::class)],
            'is_archive' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'logo.image' => 'Logo must be a valid image.',
            'favicon.image' => 'Favicon must be a valid image.',
            'website.url' => 'Website must be a valid URL.',
            'email.email' => 'Must be a valid email address.',
            'facebook.url' => 'Facebook must be a valid URL.',
            'youtube.url' => 'YouTube must be a valid URL.',
            'twitter.url' => 'Twitter must be a valid URL.',
            'instagram.url' => 'Instagram must be a valid URL.',
            'linkedin.url' => 'LinkedIn must be a valid URL.',
            'pinterest.url' => 'Pinterest must be a valid URL.',
        ];
    }
}
