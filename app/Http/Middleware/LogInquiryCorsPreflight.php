<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * TEMPORARY: remove after diagnosing deployed inquiry CORS preflights.
 */
class LogInquiryCorsPreflight
{
    private const COMPLETED_MESSAGE = 'Temporary inquiry CORS preflight diagnostic completed.';

    private const FAILED_MESSAGE = 'Temporary inquiry CORS preflight diagnostic pipeline threw before response.';

    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->isMethod('OPTIONS') || trim($request->path(), '/') !== 'api/inquiries') {
            return $next($request);
        }

        $requestFields = [
            'method' => $request->method(),
            'path' => $request->path(),
            'origin' => $request->header('Origin'),
            'access_control_request_method' => $request->header('Access-Control-Request-Method'),
            'access_control_request_headers' => $request->header('Access-Control-Request-Headers'),
        ];

        try {
            $response = $next($request);
        } catch (Throwable $exception) {
            $this->logSafely(self::FAILED_MESSAGE, $requestFields + [
                'response_status' => null,
                'access_control_allow_origin' => null,
                'access_control_allow_methods' => null,
                'access_control_allow_headers' => null,
            ], 'warning');

            throw $exception;
        }

        $this->logSafely(self::COMPLETED_MESSAGE, $requestFields + [
            'response_status' => $response->getStatusCode(),
            'access_control_allow_origin' => $response->headers->get('Access-Control-Allow-Origin'),
            'access_control_allow_methods' => $response->headers->get('Access-Control-Allow-Methods'),
            'access_control_allow_headers' => $response->headers->get('Access-Control-Allow-Headers'),
        ], 'info');

        return $response;
    }

    /**
     * A diagnostic logging failure must not change the inquiry response.
     *
     * @param  array<string, int|string|null>  $context
     */
    private function logSafely(string $message, array $context, string $level): void
    {
        try {
            $logger = Log::channel('stderr');
            $logger->{$level}($message, $context);
        } catch (Throwable) {
            // Preserve the response or original pipeline exception if logging fails.
        }
    }
}
