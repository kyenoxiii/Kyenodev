<?php

namespace Tests\Feature;

use App\Jobs\SendProjectInquiryEmails;
use App\Models\ProjectInquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProjectInquiryApiTest extends TestCase
{
    use RefreshDatabase;

    private const FRONTEND_ORIGIN = 'https://portfolio.example';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'cors.allowed_origins' => [self::FRONTEND_ORIGIN],
            'inquiries.notification_address' => 'owner@example.test',
            'inquiries.relay_url' => 'https://script.google.com/macros/s/test/exec',
            'inquiries.relay_secret' => 'test-relay-secret',
        ]);

        Storage::fake('local');
    }

    public function test_valid_json_submission_uses_existing_workflow_and_returns_json_accepted(): void
    {
        $this->fakeSuccessfulRelay();

        $response = $this->postJson('/api/inquiries', $this->validPayload(), [
            'Origin' => self::FRONTEND_ORIGIN,
        ]);

        $response->assertAccepted()
            ->assertJsonStructure(['message'])
            ->assertJsonMissingPath('download_url')
            ->assertHeader('Access-Control-Allow-Origin', self::FRONTEND_ORIGIN);

        $inquiry = ProjectInquiry::query()->sole();
        $this->assertStringStartsWith('KYN-', $inquiry->reference);
        $this->assertSame('sent', $inquiry->notification_status);
        Storage::disk('local')->assertExists($inquiry->pdf_path);
        $this->assertStringStartsWith('%PDF', Storage::disk('local')->get($inquiry->pdf_path));
        Http::assertSentCount(2);
    }

    public function test_invalid_required_fields_return_json_validation_errors(): void
    {
        $payload = $this->validPayload();
        unset($payload['full_name']);

        $this->postJson('/api/inquiries', $payload, ['Origin' => self::FRONTEND_ORIGIN])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('full_name');

        $this->assertDatabaseCount('project_inquiries', 0);
    }

    public function test_invalid_email_returns_json_validation_error(): void
    {
        $payload = $this->validPayload();
        $payload['email'] = 'not-an-email';

        $this->postJson('/api/inquiries', $payload, ['Origin' => self::FRONTEND_ORIGIN])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->assertDatabaseCount('project_inquiries', 0);
    }

    public function test_invalid_submission_uuid_returns_json_validation_error(): void
    {
        $payload = $this->validPayload();
        $payload['submission_token'] = 'not-a-uuid';

        $this->postJson('/api/inquiries', $payload, ['Origin' => self::FRONTEND_ORIGIN])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('submission_token');
    }

    public function test_honeypot_submission_is_rejected_by_existing_validation(): void
    {
        $payload = $this->validPayload();
        $payload['_honey'] = 'bot content';

        $this->postJson('/api/inquiries', $payload, ['Origin' => self::FRONTEND_ORIGIN])
            ->assertUnprocessable();

        $this->assertDatabaseCount('project_inquiries', 0);
    }

    public function test_unapproved_and_missing_origins_are_rejected(): void
    {
        $this->postJson('/api/inquiries', $this->validPayload(), [
            'Origin' => 'https://unapproved.example',
        ])->assertForbidden();

        $this->postJson('/api/inquiries', $this->validPayload())
            ->assertForbidden();

        $this->assertDatabaseCount('project_inquiries', 0);
    }

    public function test_approved_origin_can_complete_cors_preflight(): void
    {
        $response = $this->call('OPTIONS', '/api/inquiries', [], [], [], [
            'HTTP_ORIGIN' => self::FRONTEND_ORIGIN,
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'content-type,accept',
        ]);

        $response->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', self::FRONTEND_ORIGIN);
        $this->assertStringContainsString('POST', (string) $response->headers->get('Access-Control-Allow-Methods'));
        $this->assertStringContainsString('content-type', strtolower((string) $response->headers->get('Access-Control-Allow-Headers')));
        $this->assertStringContainsString('accept', strtolower((string) $response->headers->get('Access-Control-Allow-Headers')));

        $this->assertFalse(config('cors.supports_credentials'));
    }

    public function test_unapproved_origin_receives_no_cors_permission(): void
    {
        $response = $this->call('OPTIONS', '/api/inquiries', [], [], [], [
            'HTTP_ORIGIN' => 'https://unapproved.example',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'content-type,accept',
        ]);

        $this->assertNotSame(
            'https://unapproved.example',
            $response->headers->get('Access-Control-Allow-Origin'),
        );
    }

    public function test_api_rate_limit_is_five_per_minute(): void
    {
        $this->fakeSuccessfulRelay();

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/inquiries', $this->validPayload(), [
                'Origin' => self::FRONTEND_ORIGIN,
            ])->assertAccepted();
        }

        $this->postJson('/api/inquiries', $this->validPayload(), [
            'Origin' => self::FRONTEND_ORIGIN,
        ])->assertTooManyRequests();

        $this->assertDatabaseCount('project_inquiries', 5);
    }

    public function test_duplicate_submission_token_does_not_create_another_record_or_repeat_completed_emails(): void
    {
        $this->fakeSuccessfulRelay();

        $payload = $this->validPayload();

        $this->postJson('/api/inquiries', $payload, ['Origin' => self::FRONTEND_ORIGIN])->assertAccepted();
        $this->postJson('/api/inquiries', $payload, ['Origin' => self::FRONTEND_ORIGIN])->assertAccepted();

        $this->assertDatabaseCount('project_inquiries', 1);
        Http::assertSentCount(2);
    }

    public function test_relay_failure_preserves_existing_503_semantics_and_saved_record(): void
    {
        Http::fake([
            'script.google.com/macros/s/test/exec' => fn (Request $request) => Http::response([
                'success' => false,
                'emailType' => $request->data()['emailType'],
                'error' => 'Delivery failed.',
            ], 200),
        ]);

        $this->postJson('/api/inquiries', $this->validPayload(), [
            'Origin' => self::FRONTEND_ORIGIN,
        ])->assertServiceUnavailable()
            ->assertJsonStructure(['message'])
            ->assertJsonMissingPath('exception')
            ->assertJsonMissingPath('relay_secret');

        $this->assertDatabaseCount('project_inquiries', 1);
        $this->assertSame('failed', ProjectInquiry::query()->sole()->notification_status);
    }

    public function test_existing_web_route_remains_available_and_still_rejects_cross_origin_requests(): void
    {
        $this->fakeSuccessfulRelay();

        $this->postJson('/inquiries', $this->validPayload(), [
            'Origin' => 'http://localhost',
        ])->assertAccepted();

        $this->postJson('/inquiries', $this->validPayload(), [
            'Origin' => self::FRONTEND_ORIGIN,
        ])->assertForbidden();
    }

    private function fakeSuccessfulRelay(): void
    {
        Http::fake([
            'script.google.com/macros/s/test/exec' => fn (Request $request) => Http::response([
                'success' => true,
                'emailType' => $request->data()['emailType'],
            ], 200),
        ]);
    }

    private function validPayload(): array
    {
        return [
            'submission_token' => (string) Str::uuid(),
            '_honey' => '',
            'full_name' => 'Alex Visitor',
            'email' => 'alex@example.com',
            'inquiry_type' => 'New Project',
            'service_category' => 'Software & Development',
            'specific_service' => 'Web Development',
            'budget' => '$1,000-$2,000',
            'timeline' => 'Next month',
            'description' => 'Build a small portfolio site.',
            'requirements' => 'Responsive layout and contact form.',
        ];
    }
}
