@php
    $service = implode(' — ', array_filter([
        $inquiry->service_category,
        $inquiry->specific_service ?: $inquiry->custom_service,
    ]));
    $submittedAt = $inquiry->created_at->copy()
        ->timezone('Asia/Manila')
        ->format('F j, Y \a\t g:i A');
@endphp
KYENO — New Project Inquiry

Reference: {{ $inquiry->reference }}
Submitted: {{ $submittedAt }} (Asia/Manila)

CLIENT INFORMATION
@if (filled($inquiry->full_name))
Full name: {{ $inquiry->full_name }}
@endif
@if (filled($inquiry->email))
Email: {{ $inquiry->email }}
@endif
@if (filled($inquiry->contact_number))
Contact number: {{ $inquiry->contact_number }}
@endif
@if (filled($inquiry->company))
Company: {{ $inquiry->company }}
@endif

PROJECT DETAILS
@if (filled($inquiry->inquiry_type))
Inquiry type: {{ $inquiry->inquiry_type }}
@endif
@if (filled($service))
Service: {{ $service }}
@endif
@if (filled($inquiry->project_title))
Project title: {{ $inquiry->project_title }}
@endif
@if (filled($inquiry->budget))
Budget: {{ $inquiry->budget }}
@endif
@if (filled($inquiry->timeline))
Timeline: {{ $inquiry->timeline }}
@endif
@if (filled($inquiry->description))

PROJECT DESCRIPTION
{{ $inquiry->description }}
@endif
@if (filled($inquiry->requirements))

ADDITIONAL REQUIREMENTS
{{ $inquiry->requirements }}
@endif
