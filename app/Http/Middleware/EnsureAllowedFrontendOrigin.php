<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAllowedFrontendOrigin
{
    public function handle(Request $request, Closure $next): Response
    {
        $origin = $request->headers->get('Origin');
        $allowedOrigins = config('cors.allowed_origins', []);

        if (! is_string($origin) || ! in_array($origin, $allowedOrigins, true)) {
            abort(403, 'This origin is not allowed to submit inquiries.');
        }

        return $next($request);
    }
}
