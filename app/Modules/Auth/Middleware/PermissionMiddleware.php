<?php

namespace App\Modules\Auth\Middleware;

use App\Modules\User\Enums\UserType;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Permission Middleware.
 *
 * Ensures user has specified permissions.
 * Usage: 'permission:product.view,product.create'
 */
class PermissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): Response  $next
     * @param  mixed  ...$permissions
     */
    public function handle(Request $request, Closure $next, ...$permissions): Response
    {
        if (! auth()->check()) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Unauthenticated'], 401);
            }

            return redirect()->guest(route('login'));
        }

        if (auth()->user()->type() === UserType::Admin) {
            return $next($request);
        }

        if (! auth()->user()->hasAnyPermission($permissions)) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Forbidden: Insufficient permission'], 403);
            }

            abort(403);
        }

        return $next($request);
    }
}
