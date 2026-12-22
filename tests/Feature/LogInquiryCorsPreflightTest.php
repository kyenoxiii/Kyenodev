<?php

namespace Tests\Feature;

use App\Http\Middleware\LogInquiryCorsPreflight;
use Illuminate\Foundation\Http\Kernel as HttpKernel;
use Illuminate\Http\Middleware\HandleCors;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Mockery;
use RuntimeException;
use Tests\TestCase;

class LogInquiryCorsPreflightTest extends TestCase
{
    private const ORIGIN = 'https://portfolio.example';

    private const COMPLETED_MESSAGE = 'Temporary inquiry CORS preflight diagnostic completed.';

    private const FAILED_MESSAGE = 'Temporary inquiry CORS preflight diagnostic pipeline threw before response.';

    public function test_diagnostic_wrapper_precedes_handle_cors_in_the_global_stack(): void
    {
        $stack = app(HttpKernel::class)->getGlobalMiddleware();

        $diagnosticIndex = array_search(LogInquiryCorsPreflight::class, $stack, true);
        $corsIndex = array_search(HandleCors::class, $stack, true);

        $this->assertNotFalse($diagnosticIndex);
        $this->assertNotFalse($corsIndex);
        $this->assertLessThan($corsIndex, $diagnosticIndex);
    }

    public function test_logs_only_the_approved_request_and_final_cors_response_fields(): void
    {
        config(['cors.allowed_origins' => [self::ORIGIN]]);

        $loggedContext = null;
        $logger = Mockery::mock();
        $logger->shouldReceive('info')
            ->once()
            ->withArgs(function (string $message, array $context) use (&$loggedContext): bool {
                $this->assertSame(self::COMPLETED_MESSAGE, $message);
                $loggedContext = $context;

                return true;
            });
        Log::shouldReceive('channel')->once()->with('stderr')->andReturn($logger);

        $this->call('OPTIONS', '/api/inquiries', [], [], [], [
            'HTTP_ORIGIN' => self::ORIGIN,
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'content-type,accept',
        ])->assertNoContent();

        $this->assertSame([
            'method' => 'OPTIONS',
            'path' => 'api/inquiries',
            'origin' => self::ORIGIN,
            'access_control_request_method' => 'POST',
            'access_control_request_headers' => 'content-type,accept',
            'response_status' => 204,
            'access_control_allow_origin' => self::ORIGIN,
            'access_control_allow_methods' => 'POST, OPTIONS',
            'access_control_allow_headers' => 'accept, content-type',
        ], $loggedContext);
    }

    public function test_logs_safe_fields_and_rethrows_when_the_pipeline_throws(): void
    {
        $request = Request::create('/api/inquiries', 'OPTIONS', [], [], [], [
            'HTTP_ORIGIN' => self::ORIGIN,
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'content-type,accept',
        ]);
        $exception = new RuntimeException('Do not log this exception message.');

        $logger = Mockery::mock();
        $logger->shouldReceive('warning')
            ->once()
            ->with(self::FAILED_MESSAGE, [
                'method' => 'OPTIONS',
                'path' => 'api/inquiries',
                'origin' => self::ORIGIN,
                'access_control_request_method' => 'POST',
                'access_control_request_headers' => 'content-type,accept',
                'response_status' => null,
                'access_control_allow_origin' => null,
                'access_control_allow_methods' => null,
                'access_control_allow_headers' => null,
            ]);
        Log::shouldReceive('channel')->once()->with('stderr')->andReturn($logger);

        try {
            (new LogInquiryCorsPreflight)->handle($request, function () use ($exception): never {
                throw $exception;
            });
            $this->fail('The original pipeline exception should be rethrown.');
        } catch (RuntimeException $thrown) {
            $this->assertSame($exception, $thrown);
        }
    }

    public function test_unrelated_requests_are_not_logged_or_changed(): void
    {
        Log::shouldReceive('channel')->never();

        $middleware = new LogInquiryCorsPreflight;
        $unrelatedOptions = Request::create('/api/other', 'OPTIONS');
        $postToInquiry = Request::create('/api/inquiries', 'POST');
        $firstResponse = new Response('unchanged', 200);
        $secondResponse = new Response('also unchanged', 202);

        $this->assertSame(
            $firstResponse,
            $middleware->handle($unrelatedOptions, fn () => $firstResponse),
        );
        $this->assertSame(
            $secondResponse,
            $middleware->handle($postToInquiry, fn () => $secondResponse),
        );
    }
}
