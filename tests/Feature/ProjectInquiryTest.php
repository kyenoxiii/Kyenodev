<?php

namespace Tests\Feature;

use App\Jobs\SendProjectInquiryEmails;
use App\Mail\ProjectInquiryNotification;
use App\Models\ProjectInquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProjectInquiryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'inquiries.notification_address' => 'owner@example.test',
            'inquiries.relay_url' => 'https://script.google.com/macros/s/test/exec',
            'inquiries.relay_secret' => 'test-relay-secret',
        ]);
        $routeParts = parse_url(route('inquiries.store'));
        $sameOrigin = ($routeParts['scheme'] ?? 'http').'://'.($routeParts['host'] ?? 'localhost')
            .(isset($routeParts['port']) ? ':'.$routeParts['port'] : '');
        $this->withHeader('Origin', $sameOrigin);
    }

    public function test_inquiry_form_posts_to_laravel_with_csrf_protection(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee(route('inquiries.store'), false)
            ->assertSee('name="_token"', false)
            ->assertSee('name="contact_number"', false)
            ->assertSee('name="company"', false)
            ->assertSee('name="project_title"', false)
            ->assertDontSee('formsubmit.co')
            ->assertDontSee('data-inquiry-reference')
            ->assertDontSee('data-inquiry-download');
    }

    public function test_valid_submission_is_saved_rendered_and_forced_to_workerless_sync_queue(): void
    {
        Storage::fake('local');
        Queue::fake();
        config(['queue.default' => 'database']);

        $payload = $this->validPayload();
        $payload['contact_number'] = '+63 917 123 4567';
        $payload['company'] = 'Acme Studio';
        $payload['project_title'] = 'Client Portal';

        $response = $this->postJson(route('inquiries.store'), $payload);

        $response->assertAccepted()
            ->assertJsonStructure(['message'])
            ->assertJsonMissingPath('reference')
            ->assertJsonMissingPath('download_url');

        $inquiry = ProjectInquiry::query()->sole();

        $this->assertDatabaseHas('project_inquiries', [
            'id' => $inquiry->id,
            'notification_status' => 'queued',
            'contact_number' => '+63 917 123 4567',
            'company' => 'Acme Studio',
            'project_title' => 'Client Portal',
        ]);
        Storage::disk('local')->assertExists($inquiry->pdf_path);
        $this->assertStringStartsWith('%PDF', Storage::disk('local')->get($inquiry->pdf_path));
        $this->assertCount(1, Queue::pushed(SendProjectInquiryEmails::class));
        $this->assertSame('sync', Queue::pushed(SendProjectInquiryEmails::class)[0]->connection);
    }

    public function test_invalid_submission_is_rejected_without_processing(): void
    {
        Storage::fake('local');
        Queue::fake();

        $payload = $this->validPayload();
        $payload['email'] = 'not-an-email';

        $this->postJson(route('inquiries.store'), $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->assertDatabaseCount('project_inquiries', 0);
        $this->assertCount(0, Queue::pushed(SendProjectInquiryEmails::class));
        $this->assertEmpty(Storage::disk('local')->allFiles());
    }

    public function test_name_initials_are_capitalized_before_saving(): void
    {
        Storage::fake('local');
        Queue::fake();
        $payload = $this->validPayload();
        $payload['full_name'] = "mar a. o'neil";

        $this->postJson(route('inquiries.store'), $payload)->assertAccepted();

        $this->assertDatabaseHas('project_inquiries', [
            'full_name' => "Mar A. O'Neil",
        ]);
    }

    public function test_submission_is_not_accepted_without_https_relay_configuration(): void
    {
        Storage::fake('local');
        Queue::fake();
        config(['inquiries.relay_url' => 'http://script.google.com/macros/s/test/exec']);

        $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertServiceUnavailable()
            ->assertJson([
                'message' => 'The inquiry form is temporarily unavailable. Please try again later.',
            ]);

        $this->assertDatabaseCount('project_inquiries', 0);
        $this->assertCount(0, Queue::pushed(SendProjectInquiryEmails::class));
        $this->assertEmpty(Storage::disk('local')->allFiles());
    }

    public function test_submission_is_not_accepted_without_relay_secret(): void
    {
        Storage::fake('local');
        Queue::fake();
        config(['inquiries.relay_secret' => null]);

        $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertServiceUnavailable();

        $this->assertDatabaseCount('project_inquiries', 0);
        $this->assertCount(0, Queue::pushed(SendProjectInquiryEmails::class));
    }

    public function test_submission_is_not_accepted_when_relay_host_is_not_google_apps_script(): void
    {
        Storage::fake('local');
        Queue::fake();
        config(['inquiries.relay_url' => 'https://example.com/relay']);

        $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertServiceUnavailable();

        $this->assertDatabaseCount('project_inquiries', 0);
        $this->assertCount(0, Queue::pushed(SendProjectInquiryEmails::class));
    }

    public function test_honeypot_submission_is_rejected(): void
    {
        Storage::fake('local');
        Queue::fake();

        $payload = $this->validPayload();
        $payload['_honey'] = 'bot content';

        $this->postJson(route('inquiries.store'), $payload)
            ->assertUnprocessable();

        $this->assertDatabaseCount('project_inquiries', 0);
        $this->assertCount(0, Queue::pushed(SendProjectInquiryEmails::class));
    }

    public function test_cross_origin_inquiry_submission_is_rejected(): void
    {
        Storage::fake('local');
        Queue::fake();

        $this->withHeader('Origin', 'https://attacker.example')
            ->postJson(route('inquiries.store'), $this->validPayload())
            ->assertForbidden();

        $this->assertDatabaseCount('project_inquiries', 0);
        $this->assertCount(0, Queue::pushed(SendProjectInquiryEmails::class));
    }

    public function test_repeated_submission_token_does_not_create_or_requeue_completed_notifications(): void
    {
        Storage::fake('local');
        Queue::fake();
        $payload = $this->validPayload();

        $this->postJson(route('inquiries.store'), $payload)->assertAccepted();
        $inquiry = ProjectInquiry::query()->sole();
        $inquiry->forceFill([
            'owner_email_sent_at' => now(),
            'visitor_email_sent_at' => now(),
            'notification_status' => 'sent',
        ])->save();
        $this->postJson(route('inquiries.store'), $payload)->assertAccepted();

        $this->assertDatabaseCount('project_inquiries', 1);
        $this->assertCount(1, Queue::pushed(SendProjectInquiryEmails::class));
    }

    public function test_duplicate_submission_can_retry_unsent_visitor_confirmation_without_changing_owner_status(): void
    {
        Storage::fake('local');
        Queue::fake();
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());
        $inquiry->forceFill([
            'owner_email_sent_at' => now(),
            'notification_status' => 'partial',
        ])->save();
        $payload = $this->validPayload();
        $payload['submission_token'] = $inquiry->submission_token;

        $this->postJson(route('inquiries.store'), $payload)->assertAccepted();

        $this->assertDatabaseCount('project_inquiries', 1);
        $this->assertCount(1, Queue::pushed(SendProjectInquiryEmails::class));
        $this->assertDatabaseHas('project_inquiries', [
            'id' => $inquiry->id,
            'notification_status' => 'partial',
            'visitor_email_sent_at' => null,
        ]);
    }

    public function test_signed_download_returns_the_pdf_and_rejects_tampered_links(): void
    {
        Storage::fake('local');
        Queue::fake();

        $response = $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertAccepted();
        $inquiry = ProjectInquiry::query()->sole();
        $downloadUrl = URL::temporarySignedRoute(
            'inquiries.download',
            now()->addDays(7),
            ['inquiry' => $inquiry->id],
        );

        $this->get($downloadUrl)
            ->assertOk()
            ->assertDownload();

        $tamperedUrl = preg_replace('/signature=[^&]+/', 'signature=invalid', $downloadUrl);
        $this->get($tamperedUrl)->assertForbidden();
    }

    public function test_signed_download_expires_after_seven_days(): void
    {
        Storage::fake('local');
        Queue::fake();

        $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertAccepted();
        $inquiry = ProjectInquiry::query()->sole();
        $downloadUrl = URL::temporarySignedRoute(
            'inquiries.download',
            now()->addDays(7),
            ['inquiry' => $inquiry->id],
        );

        $this->travel(8)->days();

        $this->get($downloadUrl)->assertForbidden();
    }

    public function test_rate_limit_rejects_excess_inquiries(): void
    {
        Storage::fake('local');
        Queue::fake();

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson(route('inquiries.store'), $this->validPayload())
                ->assertAccepted();
        }

        $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertTooManyRequests();

        $this->assertDatabaseCount('project_inquiries', 5);
    }

    public function test_email_job_sends_owner_and_visitor_messages_through_the_same_relay(): void
    {
        Storage::fake('local');
        Mail::fake();
        $this->fakeSuccessfulRelay();
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());
        $inquiry->forceFill([
            'contact_number' => '+63 917 123 4567',
            'company' => 'Acme Studio',
            'project_title' => 'Client Portal',
            'budget' => 'PHP 50,000',
            'timeline' => 'Four weeks',
            'requirements' => 'Accessible and responsive.',
            'created_at' => Carbon::parse('2025-01-15 18:30:00', 'UTC'),
        ])->save();
        Storage::disk('local')->put($inquiry->pdf_path, '%PDF-test');

        (new SendProjectInquiryEmails($inquiry->id))->handle();

        Http::assertSentCount(2);
        Http::assertSent(function (Request $request) use ($inquiry): bool {
            $payload = $request->data();

            return $request->method() === 'POST'
                && $request->url() === config('inquiries.relay_url')
                && $payload['secret'] === 'test-relay-secret'
                && $payload['emailType'] === 'owner'
                && $payload['to'] === 'owner@example.test'
                && $payload['subject'] === "KYENODEV Inquiry: {$inquiry->inquiry_type} — {$inquiry->reference}"
                && $payload['inquiry']['reference'] === $inquiry->reference
                && $payload['inquiry']['contact_number'] === '+63 917 123 4567'
                && $payload['inquiry']['company'] === 'Acme Studio'
                && $payload['inquiry']['project_title'] === 'Client Portal'
                && $payload['inquiry']['service_details'] === 'Software & Development — Web Development'
                && $payload['inquiry']['budget'] === 'PHP 50,000'
                && $payload['inquiry']['timeline'] === 'Four weeks'
                && $payload['inquiry']['requirements'] === 'Accessible and responsive.'
                && $payload['inquiry']['submitted_at'] === 'January 16, 2025 at 2:30 AM'
                && $payload['inquiry']['timezone'] === 'Asia/Manila'
                && str_contains($payload['htmlBody'], e($inquiry->full_name))
                && str_contains($payload['htmlBody'], 'Asia/Manila')
                && str_contains($payload['textBody'], $inquiry->description)
                && $payload['attachment']['filename'] === basename($inquiry->pdf_path)
                && $payload['attachment']['mime_type'] === 'application/pdf'
                && base64_decode($payload['attachment']['base64'], true) === '%PDF-test';
        });
        Http::assertSent(function (Request $request) use ($inquiry): bool {
            $payload = $request->data();

            return $payload['emailType'] === 'visitor'
                && $payload['to'] === $inquiry->email
                && $payload['subject'] === 'Your KYENODEV Project Inquiry Has Been Received'
                && str_contains($payload['htmlBody'], e($inquiry->full_name))
                && str_contains($payload['htmlBody'], 'I have been notified of your inquiry')
                && str_contains($payload['textBody'], $inquiry->reference)
                && str_contains($payload['textBody'], 'Thank you for reaching out to KYENODEV!')
                && ! array_key_exists('attachment', $payload)
                && ! array_key_exists('inquiry', $payload);
        });
        Mail::assertNothingSent();

        $inquiry->refresh();
        $this->assertNotNull($inquiry->owner_email_sent_at);
        $this->assertNotNull($inquiry->visitor_email_sent_at);
        $this->assertDatabaseHas('project_inquiries', [
            'id' => $inquiry->id,
            'notification_status' => 'sent',
        ]);
    }

    public function test_missing_pdf_does_not_prevent_both_relay_emails(): void
    {
        Storage::fake('local');
        $this->fakeSuccessfulRelay();
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());

        (new SendProjectInquiryEmails($inquiry->id))->handle();

        Http::assertSent(fn (Request $request): bool => $request->data()['emailType'] === 'owner'
            && ($request->data()['attachment'] ?? null) === null);
        Http::assertSent(fn (Request $request): bool => $request->data()['emailType'] === 'visitor'
            && ! array_key_exists('attachment', $request->data()));
        $this->assertNotNull($inquiry->fresh()->owner_email_sent_at);
        $this->assertNotNull($inquiry->fresh()->visitor_email_sent_at);
    }

    public function test_owner_relay_failure_prevents_visitor_email_and_sets_no_timestamps(): void
    {
        Storage::fake('local');
        Http::fake([
            'script.google.com/macros/s/test/exec' => fn (Request $request) => Http::response([
                'success' => false,
                'emailType' => $request->data()['emailType'],
                'error' => 'Email send failed.',
            ], 200),
        ]);
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());

        try {
            (new SendProjectInquiryEmails($inquiry->id))->handle();
            $this->fail('A failed owner delivery must prevent visitor delivery.');
        } catch (\RuntimeException) {
            // The inquiry remains eligible for an owner delivery retry.
        }

        Http::assertSentCount(1);
        $this->assertSame('owner', Http::recorded()[0][0]->data()['emailType']);
        $this->assertNull($inquiry->fresh()->owner_email_sent_at);
        $this->assertNull($inquiry->fresh()->visitor_email_sent_at);
        $this->assertSame('queued', $inquiry->fresh()->notification_status);
    }

    public function test_http_and_non_json_owner_relay_failures_do_not_mark_delivery_successful(): void
    {
        Storage::fake('local');
        Http::fakeSequence()
            ->push(['success' => true, 'emailType' => 'owner'], 502)
            ->push('<html>Temporary relay error</html>', 200, ['Content-Type' => 'text/html']);

        foreach (range(1, 2) as $attempt) {
            $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());

            try {
                (new SendProjectInquiryEmails($inquiry->id))->handle();
                $this->fail('An unsuccessful owner relay response must be retried.');
            } catch (\RuntimeException) {
                $this->assertNull($inquiry->fresh()->owner_email_sent_at);
                $this->assertNull($inquiry->fresh()->visitor_email_sent_at);
                $this->assertSame('queued', $inquiry->fresh()->notification_status);
            }
        }

        Http::assertSentCount(2);
    }

    public function test_visitor_relay_failure_preserves_owner_delivery_for_a_visitor_only_retry(): void
    {
        Storage::fake('local');
        Http::fakeSequence()
            ->push(['success' => true, 'emailType' => 'owner'], 200)
            ->push(['success' => false, 'emailType' => 'visitor', 'error' => 'Email send failed.'], 200)
            ->push(['success' => true, 'emailType' => 'visitor'], 200);
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());

        try {
            (new SendProjectInquiryEmails($inquiry->id))->handle();
            $this->fail('The visitor failure should remain retryable.');
        } catch (\RuntimeException) {
            $this->assertNotNull($inquiry->fresh()->owner_email_sent_at);
            $this->assertNull($inquiry->fresh()->visitor_email_sent_at);
            $this->assertSame('partial', $inquiry->fresh()->notification_status);
        }

        (new SendProjectInquiryEmails($inquiry->id))->handle();

        Http::assertSentCount(3);
        $types = Http::recorded()->map(fn (array $pair): string => $pair[0]->data()['emailType'])->all();
        $this->assertSame(['owner', 'visitor', 'visitor'], $types);
        $this->assertNotNull($inquiry->fresh()->owner_email_sent_at);
        $this->assertNotNull($inquiry->fresh()->visitor_email_sent_at);
        $this->assertSame('sent', $inquiry->fresh()->notification_status);
    }

    public function test_successful_notification_retry_does_not_repeat_either_email(): void
    {
        Storage::fake('local');
        $this->fakeSuccessfulRelay();
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());

        (new SendProjectInquiryEmails($inquiry->id))->handle();
        (new SendProjectInquiryEmails($inquiry->id))->handle();

        Http::assertSentCount(2);
        $this->assertNotNull($inquiry->fresh()->owner_email_sent_at);
        $this->assertNotNull($inquiry->fresh()->visitor_email_sent_at);
    }

    public function test_invalid_stored_visitor_email_fails_only_after_owner_delivery(): void
    {
        Storage::fake('local');
        $this->fakeSuccessfulRelay();
        $attributes = $this->inquiryAttributes();
        $attributes['email'] = 'invalid-address';
        $inquiry = ProjectInquiry::query()->create($attributes);

        try {
            (new SendProjectInquiryEmails($inquiry->id))->handle();
            $this->fail('An invalid visitor address must not be sent to the relay.');
        } catch (\RuntimeException $exception) {
            $this->assertSame('An inquiry notification recipient is invalid.', $exception->getMessage());
        }

        Http::assertSentCount(1);
        $this->assertSame('owner', Http::recorded()[0][0]->data()['emailType']);
        $this->assertNotNull($inquiry->fresh()->owner_email_sent_at);
        $this->assertNull($inquiry->fresh()->visitor_email_sent_at);
        $this->assertSame('partial', $inquiry->fresh()->notification_status);
    }

    public function test_submission_response_and_status_are_partial_when_visitor_relay_fails_after_owner_success(): void
    {
        Storage::fake('local');
        Http::fakeSequence()
            ->push(['success' => true, 'emailType' => 'owner'], 200)
            ->push(['success' => false, 'emailType' => 'visitor', 'error' => 'Email send failed.'], 200);

        $response = $this->postJson(route('inquiries.store'), $this->validPayload());
        $response->assertAccepted()
            ->assertJson(['message' => 'Your inquiry was received and the owner was notified, but the confirmation email could not be sent yet.']);

        $inquiry = ProjectInquiry::query()->sole();
        $this->assertNotNull($inquiry->owner_email_sent_at);
        $this->assertNull($inquiry->visitor_email_sent_at);
        $this->assertSame('partial', $inquiry->notification_status);
        Http::assertSentCount(2);
    }

    public function test_apps_script_redirects_are_followed_for_each_message_without_resending_secret(): void
    {
        Storage::fake('local');
        Http::fakeSequence()
            ->push('', 302, ['Location' => 'https://script.googleusercontent.com/macros/echo?token=owner'])
            ->push(['success' => true, 'emailType' => 'owner'], 200)
            ->push('', 302, ['Location' => 'https://script.googleusercontent.com/macros/echo?token=visitor'])
            ->push(['success' => true, 'emailType' => 'visitor'], 200);
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());

        (new SendProjectInquiryEmails($inquiry->id))->handle();

        Http::assertSentCount(4);
        Http::assertSent(fn (Request $request): bool => $request->method() === 'POST'
            && $request->data()['emailType'] === 'owner'
            && $request->data()['secret'] === 'test-relay-secret');
        Http::assertSent(fn (Request $request): bool => $request->method() === 'POST'
            && $request->data()['emailType'] === 'visitor'
            && $request->data()['secret'] === 'test-relay-secret');
        Http::assertSent(fn (Request $request): bool => $request->method() === 'GET'
            && str_contains($request->url(), 'token=owner')
            && ! isset($request->data()['secret']));
        Http::assertSent(fn (Request $request): bool => $request->method() === 'GET'
            && str_contains($request->url(), 'token=visitor')
            && ! isset($request->data()['secret']));
        $this->assertNotNull($inquiry->fresh()->owner_email_sent_at);
        $this->assertNotNull($inquiry->fresh()->visitor_email_sent_at);
    }

    public function test_owner_notification_includes_optional_values_and_manila_time_in_html_and_text(): void
    {
        $attributes = array_merge($this->inquiryAttributes(), [
            'contact_number' => '+63 917 123 4567',
            'company' => 'Acme Studio',
            'project_title' => 'Client Portal',
            'budget' => 'PHP 50,000',
            'timeline' => 'Four weeks',
            'requirements' => 'Accessible and responsive.',
        ]);
        $inquiry = ProjectInquiry::query()->create($attributes);
        $inquiry->forceFill([
            'created_at' => Carbon::parse('2025-01-15 18:30:00', 'UTC'),
        ])->save();

        $mail = new ProjectInquiryNotification($inquiry);
        $html = $mail->render();
        $textView = $mail->content()->text;
        $text = view($textView, ['inquiry' => $inquiry])->render();

        $this->assertSame('Kyenodev Inquiry: New Project', $mail->envelope()->subject);
        $this->assertSame('emails.project-inquiry-notification-text', $textView);
        $this->assertSame([], $mail->attachments());
        $this->assertStringContainsString('January 16, 2025 at 2:30 AM (Asia/Manila)', $html);
        $this->assertStringContainsString('January 16, 2025 at 2:30 AM (Asia/Manila)', $text);

        foreach ([
            $inquiry->reference,
            $inquiry->full_name,
            $inquiry->email,
            $inquiry->contact_number,
            $inquiry->company,
            $inquiry->project_title,
            $inquiry->budget,
            $inquiry->timeline,
            $inquiry->description,
            $inquiry->requirements,
        ] as $value) {
            $this->assertStringContainsString(e($value), $html);
            $this->assertStringContainsString($value, $text);
        }
    }

    public function test_owner_notification_omits_empty_optional_fields(): void
    {
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());
        $mail = new ProjectInquiryNotification($inquiry);
        $html = $mail->render();
        $text = view($mail->content()->text, ['inquiry' => $inquiry])->render();

        foreach (['Contact number', 'Company', 'Project title', 'Budget', 'Timeline', 'Additional Requirements'] as $label) {
            $this->assertStringNotContainsString($label, $html);
            $this->assertStringNotContainsString($label, $text);
        }
    }

    public function test_database_queue_worker_processes_project_inquiry_notifications(): void
    {
        Storage::fake('local');
        $this->fakeSuccessfulRelay();
        config(['queue.default' => 'database']);

        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());
        Storage::disk('local')->put($inquiry->pdf_path, '%PDF-test');
        SendProjectInquiryEmails::dispatch($inquiry->id);

        $this->assertDatabaseCount('jobs', 1);
        $this->assertSame(0, Artisan::call('queue:work', [
            'connection' => 'database',
            '--once' => true,
            '--tries' => 1,
            '--sleep' => 0,
        ]));

        $this->assertDatabaseCount('jobs', 0);
        $this->assertDatabaseHas('project_inquiries', [
            'id' => $inquiry->id,
            'notification_status' => 'sent',
        ]);
        $this->assertNotNull($inquiry->fresh()->owner_email_sent_at);
        $this->assertNotNull($inquiry->fresh()->visitor_email_sent_at);
        Http::assertSentCount(2);
    }

    public function test_terminal_relay_failure_marks_the_inquiry_failed_and_logs_no_message_body(): void
    {
        Log::shouldReceive('error')
            ->once()
            ->with('Project inquiry email delivery failed.', [
                'reference' => 'KYN-TEST',
                'exception' => 'RuntimeException',
            ]);

        $attributes = $this->inquiryAttributes();
        $attributes['reference'] = 'KYN-TEST';
        $inquiry = ProjectInquiry::query()->create($attributes);

        (new SendProjectInquiryEmails($inquiry->id))
            ->failed(new \RuntimeException('Do not log submitted content.'));

        $this->assertDatabaseHas('project_inquiries', [
            'id' => $inquiry->id,
            'notification_status' => 'failed',
        ]);
    }

    public function test_terminal_visitor_failure_preserves_owner_delivery_as_partial(): void
    {
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());
        $inquiry->forceFill(['owner_email_sent_at' => now()])->save();

        (new SendProjectInquiryEmails($inquiry->id))
            ->failed(new \RuntimeException('Visitor mail unavailable.'));

        $this->assertDatabaseHas('project_inquiries', [
            'id' => $inquiry->id,
            'notification_status' => 'partial',
            'owner_email_sent_at' => $inquiry->owner_email_sent_at,
            'visitor_email_sent_at' => null,
        ]);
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

    private function inquiryAttributes(): array
    {
        return [
            'reference' => 'KYN-'.strtoupper((string) Str::ulid()),
            'submission_token' => (string) Str::uuid(),
            'full_name' => 'Alex Visitor',
            'email' => 'alex@example.com',
            'inquiry_type' => 'New Project',
            'service_category' => 'Software & Development',
            'specific_service' => 'Web Development',
            'description' => 'Build a small portfolio site.',
            'notification_status' => 'queued',
            'pdf_path' => 'inquiries/test.pdf',
        ];
    }
}
