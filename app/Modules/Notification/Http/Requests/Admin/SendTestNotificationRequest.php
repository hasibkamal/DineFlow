<?php

namespace App\Modules\Notification\Http\Requests\Admin;

use App\Modules\Notification\Enums\NotificationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SendTestNotificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('send', NotificationType::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(NotificationType::class)],
            'recipient' => [
                'required',
                'string',
                'max:255',
                Rule::when($this->input('type') === NotificationType::Email->value, ['email'], ['regex:/^\+?[0-9]{8,15}$/']),
            ],
            'subject' => ['required', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'recipient.regex' => 'The recipient must be a phone number with 8 to 15 digits, optionally starting with +.',
        ];
    }
}
