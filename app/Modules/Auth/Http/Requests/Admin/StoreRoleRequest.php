<?php

namespace App\Modules\Auth\Http\Requests\Admin;

use App\Modules\Auth\Services\RoleService;
use App\Modules\User\Enums\UserType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class StoreRoleRequest extends FormRequest
{
    public function __construct(private readonly RoleService $roleService) {}

    public function authorize(): bool
    {
        return $this->user()->can('create', Role::class);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('roles', 'name')->where('type', $this->input('type'))],
            'type' => ['required', Rule::enum(UserType::class), Rule::in($this->roleService->allowedTypeValues($this->user()))],
            'guard_name' => ['nullable', 'string', 'max:255'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['integer', 'exists:permissions,id'],
        ];
    }
}
