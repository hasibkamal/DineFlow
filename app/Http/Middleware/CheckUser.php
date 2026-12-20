<?php

namespace App\Http\Middleware;

use App\Modules\User\Enums\UserStatus;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckUser
{
    public function handle(Request $request, Closure $next): Response
    {
        $status = $request->user()?->profile?->status;

        if ($status !== UserStatus::Active) {
            [$code, $message, $route] = match ($status) {
                UserStatus::Pending => [
                    403,
                    'Your account is pending activation. Please contact support.',
                    'pending',
                ],
                UserStatus::Inactive => [
                    403,
                    'Your account is inactive. Please contact support to reactivate your account.',
                    'inactive',
                ],
                UserStatus::Suspended => [
                    423,
                    'Your account has been suspended. Please contact support.',
                    'suspended',
                ],
                default => [
                    404,
                    'Your account profile is incomplete. Please contact support.',
                    'not-found',
                ],
            };

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => $message,
                ], $code);
            }

            return redirect()->route($route);
        }

        return $next($request);
    }
}
