<?php

namespace App\Jobs;

use App\Mail\ProjectInquiryConfirmation;
use App\Models\ProjectInquiry;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class SendProjectInquiryEmails implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public array $backoff = [60, 300];

    public function __construct(public int $inquiryId) {}

    public function handle(): void
    {
        $inquiry = ProjectInquiry::query()->findOrFail($this->inquiryId);

        if (! $inquiry->owner_email_sent_at) {
            $this->sendOwnerNotification($inquiry);
            $inquiry->forceFill([
                'owner_email_sent_at' => now(),
                'notification_status' => 'partial',
            ])->save();
        }

        if (! $inquiry->visitor_email_sent_at) {
            $this->assertVisitorMailerCanDeliver();
            Mail::to($inquiry->email)->send(new ProjectInquiryConfirmation($inquiry));
            $inquiry->forceFill([
                'visitor_email_sent_at' => now(),
                'notification_status' => 'sent',
            ])->save();
        }
    }

    public function failed(?Throwable $exception): void
    {
        $inquiry = ProjectInquiry::query()->find($this->inquiryId);

        if ($inquiry) {
            $inquiry->forceFill([
                'notification_status' => $inquiry->owner_email_sent_at ? 'partial' : 'failed',
            ])->save();
        }

        Log::error('Project inquiry email delivery failed.', [
            'reference' => $inquiry?->reference,
            'exception' => $exception ? class_basename($exception) : 'Unknown',
        ]);
    }

    private function sendOwnerNotification(ProjectInquiry $inquiry): void
    {
        $url = config('inquiries.relay_url');
        $parts = is_string($url) ? parse_url($url) : false;
        $secret = config('inquiries.relay_secret');
        $recipient = config('inquiries.notification_address');

        if (! is_array($parts)
            || filter_var($url, FILTER_VALIDATE_URL) === false
            || strtolower($parts['scheme'] ?? '') !== 'https'
            || strtolower($parts['host'] ?? '') !== 'script.google.com'
            || isset($parts['user'])
            || isset($parts['pass'])
            || (isset($parts['port']) && $parts['port'] !== 443)
            || ! filled($secret)
            || ! filled($recipient)) {
            throw new RuntimeException('The inquiry relay is not configured for secure delivery.');
        }

        $submittedDate = $inquiry->created_at->copy()->timezone('Asia/Manila');
        $submittedAt = $submittedDate->format('F j, Y').' at '.$submittedDate->format('g:i A');
        $service = implode(' — ', array_filter([
            $inquiry->service_category,
            $inquiry->specific_service ?: $inquiry->custom_service,
        ]));

        $payload = [
            'secret' => $secret,
            'to' => $recipient,
            'subject' => "KYENODEV Inquiry: {$inquiry->inquiry_type} — {$inquiry->reference}",
            'htmlBody' => view('emails.project-inquiry-notification', ['inquiry' => $inquiry])->render(),
            'textBody' => view('emails.project-inquiry-notification-text', ['inquiry' => $inquiry])->render(),
            'inquiry' => [
                'reference' => $inquiry->reference,
                'full_name' => $inquiry->full_name,
                'email' => $inquiry->email,
                'contact_number' => $inquiry->contact_number,
                'company' => $inquiry->company,
                'inquiry_type' => $inquiry->inquiry_type,
                'service_category' => $inquiry->service_category,
                'specific_service' => $inquiry->specific_service,
                'custom_service' => $inquiry->custom_service,
                'service_details' => $service,
                'project_title' => $inquiry->project_title,
                'budget' => $inquiry->budget,
                'timeline' => $inquiry->timeline,
                'description' => $inquiry->description,
                'requirements' => $inquiry->requirements,
                'submitted_at' => $submittedAt,
                'timezone' => 'Asia/Manila',
            ],
            'attachment' => $this->pdfAttachment($inquiry),
        ];

        $response = Http::acceptJson()
            ->asJson()
            ->timeout(25)
            ->withOptions(['allow_redirects' => false])
            ->post($url, $payload);

        $visited = [];
        for ($redirectCount = 0; $response->redirect(); $redirectCount++) {
            if ($redirectCount >= 5 || ! in_array($response->status(), [301, 302, 303], true)) {
                throw new RuntimeException('The inquiry relay returned an unsupported redirect.');
            }

            $location = $response->header('Location');
            $redirectParts = is_string($location) ? parse_url($location) : false;
            $redirectHost = is_array($redirectParts) ? strtolower($redirectParts['host'] ?? '') : '';
            $redirectKey = is_string($location) ? $location : '';

            if (! is_array($redirectParts)
                || strtolower($redirectParts['scheme'] ?? '') !== 'https'
                || $redirectHost !== 'script.googleusercontent.com'
                || isset($redirectParts['user'])
                || isset($redirectParts['pass'])
                || (isset($redirectParts['port']) && $redirectParts['port'] !== 443)
                || isset($visited[$redirectKey])) {
                throw new RuntimeException('The inquiry relay returned an invalid redirect.');
            }

            $visited[$redirectKey] = true;
            $response = Http::acceptJson()
                ->timeout(25)
                ->withOptions(['allow_redirects' => false])
                ->get($location);
        }

        $result = $response->json();
        if (! $response->successful() || ! is_array($result) || ($result['success'] ?? null) !== true) {
            throw new RuntimeException('The inquiry relay did not confirm successful delivery.');
        }
    }

    private function assertVisitorMailerCanDeliver(): void
    {
        $mailer = config('mail.default');

        if (! is_string($mailer) || $mailer === '' || ! $this->mailerCanDeliver($mailer)) {
            throw new RuntimeException('The configured visitor mailer does not deliver email.');
        }
    }

    private function mailerCanDeliver(string $mailer, array $visited = []): bool
    {
        if (isset($visited[$mailer])) {
            return false;
        }

        $visited[$mailer] = true;
        $definition = config("mail.mailers.{$mailer}");
        if (! is_array($definition)) {
            return false;
        }

        $transport = $definition['transport'] ?? null;
        if (in_array($transport, ['log', 'array', 'null'], true)) {
            return false;
        }

        if (in_array($transport, ['failover', 'roundrobin'], true)) {
            $mailers = $definition['mailers'] ?? [];

            return is_array($mailers)
                && $mailers !== []
                && collect($mailers)->every(fn (string $candidate): bool => $this->mailerCanDeliver($candidate, $visited));
        }

        return is_string($transport) && $transport !== '';
    }

    private function pdfAttachment(ProjectInquiry $inquiry): ?array
    {
        if (! filled($inquiry->pdf_path)) {
            return null;
        }

        try {
            $disk = Storage::disk('local');
            if (! $disk->exists($inquiry->pdf_path)) {
                return null;
            }

            $contents = $disk->get($inquiry->pdf_path);
            if (! is_string($contents)) {
                return null;
            }

            return [
                'filename' => basename($inquiry->pdf_path) ?: "{$inquiry->reference}.pdf",
                'mime_type' => 'application/pdf',
                'base64' => base64_encode($contents),
            ];
        } catch (Throwable $exception) {
            Log::warning('Project inquiry PDF attachment is unavailable.', [
                'reference' => $inquiry->reference,
                'exception' => class_basename($exception),
            ]);

            return null;
        }
    }
}
