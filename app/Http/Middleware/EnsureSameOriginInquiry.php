<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSameOriginInquiry
{
    public function handle(Request $request, Closure $next): Response
    {
        $origin = $request->headers->get('Origin') ?: $request->headers->get('Referer');
        $parts = is_string($origin) ? parse_url($origin) : false;

        if (! is_array($parts)) {
            abort(403, 'Inquiry requests must come from this website.');
        }

        $originScheme = strtolower($parts['scheme'] ?? '');
        $originHost = strtolower($parts['host'] ?? '');
        $originPort = $parts['port'] ?? ($originScheme === 'https' ? 443 : 80);

        if ($originScheme !== strtolower($request->getScheme())
            || $originHost !== strtolower($request->getHost())
            || $originPort !== $request->getPort()) {
            abort(403, 'Inquiry requests must come from this website.');
        }

        return $next($request);
    }
}
