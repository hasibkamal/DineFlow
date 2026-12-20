<?php

namespace App\Modules\Auth\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * API Authenticate Middleware.
 *
 * Ensures API requests have valid Sanctum token.
 * Used with Sanctum for stateless API authentication.
 */
class ApiAuthenticate
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! auth('sanctum')->check()) {
            return response()->json([
                'message' => 'Unauthenticated',
                'errors' => [
                    'auth' => ['Valid API token required'],
                ],
            ], 401);
        }

        return $next($request);
    }
}
