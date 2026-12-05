<?php

namespace App\Jobs;

use App\Mail\ProjectInquiryConfirmation;
use App\Mail\ProjectInquiryNotification;
use App\Models\ProjectInquiry;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendProjectInquiryEmails implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public array $backoff = [60, 300];

    public function __construct(public int $inquiryId) {}

    public function handle(): void
    {
        if (! app()->environment('testing') && \in_array(config('mail.default'), ['log', 'array'], true)) {
            throw new \RuntimeException('A delivery-capable mail transport must be configured.');
        }

        $inquiry = ProjectInquiry::query()->findOrFail($this->inquiryId);

        if (! $inquiry->owner_email_sent_at) {
            Mail::to(config('inquiries.notification_address'))
                ->send(new ProjectInquiryNotification($inquiry));

            $inquiry->forceFill(['owner_email_sent_at' => now()])->save();
        }

        if (! $inquiry->visitor_email_sent_at) {
            Mail::to($inquiry->email)
                ->send(new ProjectInquiryConfirmation($inquiry));

            $inquiry->forceFill(['visitor_email_sent_at' => now()])->save();
        }

        $inquiry->forceFill(['notification_status' => 'sent'])->save();
    }

    public function failed(?Throwable $exception): void
    {
        $inquiry = ProjectInquiry::query()->find($this->inquiryId);

        if ($inquiry) {
            $inquiry->forceFill(['notification_status' => 'failed'])->save();
        }

        Log::error('Project inquiry email delivery failed.', [
            'reference' => $inquiry?->reference,
            'exception' => $exception ? class_basename($exception) : 'Unknown',
        ]);
    }
}
