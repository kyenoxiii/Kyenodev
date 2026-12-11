<?php

namespace App\Mail;

use App\Models\ProjectInquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ProjectInquiryConfirmation extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public ProjectInquiry $inquiry) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Your KYENODEV Project Inquiry Has Been Received',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.project-inquiry-confirmation',
            text: 'emails.project-inquiry-confirmation-text',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
