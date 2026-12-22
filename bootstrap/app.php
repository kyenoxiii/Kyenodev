
<?php

use App\Http\Middleware\LogInquiryCorsPreflight;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // TEMPORARY: remove after the deployed inquiry preflight is diagnosed.
        // prepend() places this wrapper before Laravel's default HandleCors middleware.
        $middleware->prepend(LogInquiryCorsPreflight::class);
        $middleware->trustProxies(at: '*');
        $middleware->validateCsrfTokens(except: ['inquiries']);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
