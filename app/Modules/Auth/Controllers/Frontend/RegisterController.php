<?php

namespace App\Modules\Auth\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Auth\DTOs\RegisterDTO;
use App\Modules\Auth\Http\Requests\Frontend\RegisterRequest;
use App\Modules\Auth\Services\AuthService;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

/**
 * Validates and creates new user accounts for Fortify.
 *
 * Fortify's RegisteredUserController owns the /register route and session
 * handling; it delegates user creation to create() via
 * Fortify::createUsersUsing() (see FortifyServiceProvider), so this
 * controller has no routed actions of its own. The verification email
 * follows from Fortify's Registered event (see
 * User::sendEmailVerificationNotification()).
 */
class RegisterController extends Controller implements CreatesNewUsers
{
    public function __construct(private readonly AuthService $authService) {}

    /**
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $request = new RegisterRequest;

        $validated = Validator::make($input, $request->rules(), $request->messages())->validate();

        return $this->authService->register(RegisterDTO::fromArray($validated));
    }
}
