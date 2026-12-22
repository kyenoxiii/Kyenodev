<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require __DIR__.'/../vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';

// TEMPORARY: inspect the final PHP response for the inquiry CORS discrepancy.
$request = Request::capture();

if ($request->isMethod('OPTIONS') && trim($request->path(), '/') === 'api/inquiries') {
    register_shutdown_function(static function (): void {
        try {
            $headers = [
                'access_control_allow_origin' => null,
                'access_control_allow_methods' => null,
                'access_control_allow_headers' => null,
            ];

            foreach (headers_list() as $header) {
                [$name, $value] = array_pad(explode(':', $header, 2), 2, null);
                $key = strtolower(trim($name));

                if ($key === 'access-control-allow-origin') {
                    $headers['access_control_allow_origin'] = trim((string) $value);
                } elseif ($key === 'access-control-allow-methods') {
                    $headers['access_control_allow_methods'] = trim((string) $value);
                } elseif ($key === 'access-control-allow-headers') {
                    $headers['access_control_allow_headers'] = trim((string) $value);
                }
            }

            $outputFile = null;
            $outputLine = null;
            $hasSentHeaders = headers_sent($outputFile, $outputLine);
            $bufferLength = ob_get_length();

            error_log('Temporary inquiry PHP response diagnostic: '.json_encode([
                'response_status' => http_response_code(),
                'headers_sent' => $hasSentHeaders,
                'first_output_file' => $hasSentHeaders && $outputFile !== null
                    ? basename($outputFile)
                    : null,
                'first_output_line' => $hasSentHeaders && $outputFile !== null
                    ? $outputLine
                    : null,
                'output_buffer_length' => $bufferLength === false ? null : $bufferLength,
            ] + $headers));
        } catch (Throwable) {
            // A diagnostic failure must not interfere with the HTTP response.
        }
    });
}

$app->handleRequest($request);
