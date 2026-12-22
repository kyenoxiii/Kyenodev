<?php

use App\Http\Controllers\ProjectInquiryController;
use App\Http\Middleware\EnsureAllowedFrontendOrigin;
use Illuminate\Foundation\Http\Kernel as HttpKernel;
use Illuminate\Http\Middleware\HandleCors;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/inquiries', [ProjectInquiryController::class, 'store'])
    ->middleware([EnsureAllowedFrontendOrigin::class, 'throttle:5,1'])
    ->name('api.inquiries.store');

// TEMPORARY: remove this route and config/diagnostics.php after CORS diagnosis.
Route::get('/_diagnostics/cors', function (Request $request) {
    $expectedToken = (string) config('diagnostics.cors_diagnostic_token', '');
    $providedToken = (string) $request->bearerToken();

    abort_unless(
        $expectedToken !== ''
        && $providedToken !== ''
        && hash_equals($expectedToken, $providedToken),
        404
    );

    $globalMiddleware = app(HttpKernel::class)->getGlobalMiddleware();
    $inquiryRoute = Route::getRoutes()->getByName('api.inquiries.store');
    $corsConfig = config('cors', []);

    return response()->json([
        'laravel_version' => app()->version(),
        'environment' => app()->environment(),
        'configuration_cached' => app()->configurationIsCached(),
        'global_middleware' => $globalMiddleware,
        'handle_cors_registered' => in_array(HandleCors::class, $globalMiddleware, true),
        'cors' => array_intersect_key($corsConfig, array_flip([
            'paths',
            'allowed_methods',
            'allowed_origins',
            'allowed_origins_patterns',
            'allowed_headers',
            'exposed_headers',
            'max_age',
            'supports_credentials',
        ])),
        'inquiry_route' => $inquiryRoute ? [
            'registered' => true,
            'methods' => $inquiryRoute->methods(),
            'uri' => $inquiryRoute->uri(),
            'middleware' => app('router')->gatherRouteMiddleware($inquiryRoute),
        ] : [
            'registered' => false,
            'methods' => [],
            'uri' => null,
            'middleware' => [],
        ],
    ]);
})->middleware('throttle:10,1')->name('api.diagnostics.cors');
