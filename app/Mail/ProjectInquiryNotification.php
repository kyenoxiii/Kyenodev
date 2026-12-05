<?php

namespace App\Mail;

use App\Models\ProjectInquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ProjectInquiryNotification extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public ProjectInquiry $inquiry) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Kyenodev Inquiry: {$this->inquiry->inquiry_type}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.project-inquiry-notification',
            text: 'emails.project-inquiry-notification-text',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
