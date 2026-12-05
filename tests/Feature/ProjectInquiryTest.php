<?php

namespace Tests\Feature;

use App\Jobs\SendProjectInquiryEmails;
use App\Mail\ProjectInquiryConfirmation;
use App\Mail\ProjectInquiryNotification;
use App\Models\ProjectInquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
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
            'mail.default' => 'smtp',
            'mail.mailers.smtp.host' => 'smtp.gmail.com',
            'mail.mailers.smtp.username' => 'test@example.com',
            'mail.mailers.smtp.password' => 'test-password',
            'mail.from.address' => 'test@example.com',
        ]);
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

    public function test_valid_submission_is_saved_rendered_and_queued(): void
    {
        Storage::fake('local');
        Queue::fake();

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

    public function test_submission_is_not_accepted_without_smtp_configuration(): void
    {
        Storage::fake('local');
        Queue::fake();
        config(['mail.default' => 'log']);

        $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertServiceUnavailable()
            ->assertJson([
                'message' => 'The inquiry form is temporarily unavailable. Please try again later.',
            ]);

        $this->assertDatabaseCount('project_inquiries', 0);
        $this->assertCount(0, Queue::pushed(SendProjectInquiryEmails::class));
        $this->assertEmpty(Storage::disk('local')->allFiles());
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

    public function test_repeated_submission_token_does_not_create_or_queue_duplicates(): void
    {
        Storage::fake('local');
        Queue::fake();
        $payload = $this->validPayload();

        $this->postJson(route('inquiries.store'), $payload)->assertAccepted();
        $this->postJson(route('inquiries.store'), $payload)->assertAccepted();

        $this->assertDatabaseCount('project_inquiries', 1);
        $this->assertCount(1, Queue::pushed(SendProjectInquiryEmails::class));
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

    public function test_email_job_sends_both_messages_and_marks_delivery_complete(): void
    {
        Storage::fake('local');
        Mail::fake();
        $inquiry = ProjectInquiry::query()->create($this->inquiryAttributes());
        Storage::disk('local')->put($inquiry->pdf_path, '%PDF-test');

        (new SendProjectInquiryEmails($inquiry->id))->handle();

        Mail::assertSent(ProjectInquiryNotification::class, function (ProjectInquiryNotification $mail) use ($inquiry): bool {
            $body = $mail->render();

            return $mail->hasTo(config('inquiries.notification_address'))
                && $mail->envelope()->subject === 'Kyenodev Inquiry: New Project'
                && str_contains($body, e($inquiry->full_name))
                && str_contains($body, e($inquiry->reference))
                && str_contains($body, 'Asia/Manila')
                && $mail->attachments() === [];
        });
        Mail::assertSent(ProjectInquiryConfirmation::class, function (ProjectInquiryConfirmation $mail) use ($inquiry): bool {
            $body = $mail->render();

            return $mail->hasTo($inquiry->email)
                && $mail->envelope()->subject === "We've Received Your Project Inquiry – KYENO"
                && str_contains($body, 'Thanks for reaching out, '.e($inquiry->full_name).'!')
                && str_contains($body, e($inquiry->reference))
                && str_contains($body, 'Select and copy the reference above if you need it.')
                && str_contains($body, 'KYENO – Web Developer &amp; Digital Solutions');
        });

        $this->assertDatabaseHas('project_inquiries', [
            'id' => $inquiry->id,
            'notification_status' => 'sent',
        ]);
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
        Mail::fake();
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
        Mail::assertSent(ProjectInquiryNotification::class);
        Mail::assertSent(ProjectInquiryConfirmation::class);
    }

    public function test_terminal_email_failure_marks_the_inquiry_failed_and_logs_no_message_body(): void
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
