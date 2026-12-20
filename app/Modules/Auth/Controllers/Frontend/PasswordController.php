<?php

namespace App\Modules\Auth\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Traits\PasswordValidationRules;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\ResetsUserPasswords;

/**
 * Handles the forgotten-password reset flow, delegated to reset() via
 * Fortify::resetUserPasswordsUsing() (see FortifyServiceProvider). The
 * authenticated "update password" settings route lives on SecurityController.
 */
class PasswordController extends Controller implements ResetsUserPasswords
{
    use PasswordValidationRules;

    public function __construct(private readonly AuthService $authService) {}

    /**
     * Validate and reset the user's forgotten password.
     *
     * @param  array<string, string>  $input
     */
    public function reset(User $user, array $input): void
    {
        Validator::make($input, ['password' => $this->passwordRules()])->validate();

        $this->authService->updatePassword($user, $input['password']);
    }
}
