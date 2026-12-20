<?php

namespace App\Modules\Auth\Http\Responses;

use App\Modules\User\Enums\UserType;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Symfony\Component\HttpFoundation\Response;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request): Response
    {
        $redirectTo = match ($request->user()?->type) {
            UserType::Core => route('admin.dashboard.core'),
            default => route('profile'),
        };

        return $request->wantsJson()
            ? response()->json(['two_factor' => false])
            : redirect()->intended($redirectTo);
    }
}
