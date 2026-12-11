<?php

namespace App\Jobs;

use App\Models\ProjectInquiry;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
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
            $this->sendVisitorConfirmation($inquiry);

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
        $submittedDate = $inquiry->created_at->copy()->timezone('Asia/Manila');
        $submittedAt = $submittedDate->format('F j, Y').' at '.$submittedDate->format('g:i A');
        $service = implode(' — ', array_filter([
            $inquiry->service_category,
            $inquiry->specific_service ?: $inquiry->custom_service,
        ]));

        $this->sendRelayEmail(
            emailType: 'owner',
            recipient: (string) config('inquiries.notification_address'),
            subject: "KYENODEV Inquiry: {$inquiry->inquiry_type} — {$inquiry->reference}",
            htmlBody: view('emails.project-inquiry-notification', ['inquiry' => $inquiry])->render(),
            textBody: view('emails.project-inquiry-notification-text', ['inquiry' => $inquiry])->render(),
            attachment: $this->pdfAttachment($inquiry),
            inquiryDetails: [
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
        );
    }

    private function sendVisitorConfirmation(ProjectInquiry $inquiry): void
    {
        $this->sendRelayEmail(
            emailType: 'visitor',
            recipient: $inquiry->email,
            subject: 'Your KYENODEV Project Inquiry Has Been Received',
            htmlBody: view('emails.project-inquiry-confirmation', ['inquiry' => $inquiry])->render(),
            textBody: view('emails.project-inquiry-confirmation-text', ['inquiry' => $inquiry])->render(),
        );
    }

    /**
     * Send one message through the authenticated Apps Script relay and accept
     * delivery only when its JSON response confirms this exact message type.
     *
     * @param  array<string, mixed>|null  $attachment
     * @param  array<string, mixed>|null  $inquiryDetails
     */
    private function sendRelayEmail(
        string $emailType,
        string $recipient,
        string $subject,
        string $htmlBody,
        string $textBody,
        ?array $attachment = null,
        ?array $inquiryDetails = null,
    ): void {
        $url = config('inquiries.relay_url');
        $parts = is_string($url) ? parse_url($url) : false;
        $secret = config('inquiries.relay_secret');

        if (! is_array($parts)
            || filter_var($url, FILTER_VALIDATE_URL) === false
            || strtolower($parts['scheme'] ?? '') !== 'https'
            || strtolower($parts['host'] ?? '') !== 'script.google.com'
            || isset($parts['user'])
            || isset($parts['pass'])
            || (isset($parts['port']) && $parts['port'] !== 443)
            || ! filled($secret)) {
            throw new RuntimeException('The inquiry relay is not configured for secure delivery.');
        }

        if (! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException('An inquiry notification recipient is invalid.');
        }

        $payload = [
            'secret' => $secret,
            'emailType' => $emailType,
            'to' => $recipient,
            'subject' => $subject,
            'htmlBody' => $htmlBody,
            'textBody' => $textBody,
        ];

        if ($attachment !== null) {
            $payload['attachment'] = $attachment;
        }

        if ($inquiryDetails !== null) {
            $payload['inquiry'] = $inquiryDetails;
        }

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
        if (! $response->successful()
            || ! is_array($result)
            || ($result['success'] ?? null) !== true
            || ($result['emailType'] ?? null) !== $emailType) {
            throw new RuntimeException('The inquiry relay did not confirm successful email delivery.');
        }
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
