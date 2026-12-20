<?php

namespace App\Modules\Auth\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Auth\DTOs\LoginDTO;
use App\Modules\Auth\Http\Requests\Frontend\LoginRequest;
use App\Modules\Auth\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

/**
 * Verifies login credentials for Fortify.
 *
 * Fortify's AuthenticatedSessionController owns the /login route, rate
 * limiting, the two-factor redirect, and session handling; it delegates
 * credential verification to authenticate() via Fortify::authenticateUsing()
 * (see FortifyServiceProvider), so this controller has no routed actions.
 */
class LoginController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    public function authenticate(Request $request): ?User
    {
        Validator::make(
            $request->only(['email', 'password', 'remember']),
            (new LoginRequest)->rules()
        )->validate();

        return $this->authService->attemptLogin(
            LoginDTO::fromArray($request->only(['email', 'password', 'remember']))
        );
    }
}
