<?php

namespace App\Modules\Auth\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Role Middleware.
 *
 * Ensures user has specified roles.
 * Usage: 'role:Admin,Manager'
 */
class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): Response  $next
     * @param  mixed  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (! auth()->check()) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        if (! auth()->user()->hasAnyRole($roles)) {
            return response()->json(['message' => 'Forbidden: Insufficient role permissions'], 403);
        }

        return $next($request);
    }
}
