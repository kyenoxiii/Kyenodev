<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Project Inquiry {{ $inquiry->reference }}</title>
    <style>
        body { color: #23332d; font-family: DejaVu Sans, sans-serif; font-size: 11px; line-height: 1.5; }
        h1 { color: #183d32; font-size: 24px; margin: 0 0 5px; }
        h2 { border-bottom: 1px solid #d9e0db; color: #183d32; font-size: 13px; margin: 22px 0 8px; padding-bottom: 5px; }
        .reference { color: #68756e; font-size: 12px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border-bottom: 1px solid #e6ebe7; padding: 8px 6px; text-align: left; vertical-align: top; }
        th { color: #68756e; font-size: 10px; text-transform: uppercase; width: 28%; }
        .body-copy { white-space: pre-wrap; overflow-wrap: anywhere; }
    </style>
</head>
<body>
    <h1>Project Inquiry</h1>
    <div class="reference">Reference {{ $inquiry->reference }} · {{ $inquiry->created_at->format('F j, Y \a\t g:i A T') }}</div>

    <h2>Contact</h2>
    <table>
        <tr><th>Client</th><td>{{ $inquiry->full_name }}</td></tr>
        <tr><th>Email</th><td>{{ $inquiry->email }}</td></tr>
        @if (filled($inquiry->contact_number))
            <tr><th>Contact number</th><td>{{ $inquiry->contact_number }}</td></tr>
        @endif
        @if (filled($inquiry->company))
            <tr><th>Company</th><td>{{ $inquiry->company }}</td></tr>
        @endif
        <tr><th>Inquiry type</th><td>{{ $inquiry->inquiry_type }}</td></tr>
    </table>

    <h2>Project</h2>
    <table>
        <tr><th>Service category</th><td>{{ $inquiry->service_category }}</td></tr>
        <tr><th>Specific service</th><td>{{ $inquiry->specific_service ?: $inquiry->custom_service ?: 'Not provided' }}</td></tr>
        @if (filled($inquiry->project_title))
            <tr><th>Project title</th><td>{{ $inquiry->project_title }}</td></tr>
        @endif
        <tr><th>Budget</th><td>{{ $inquiry->budget ?: 'Not provided' }}</td></tr>
        <tr><th>Timeline</th><td>{{ $inquiry->timeline ?: 'Not provided' }}</td></tr>
    </table>

    <h2>Project description</h2>
    <div class="body-copy">{{ $inquiry->description }}</div>

    @if ($inquiry->requirements)
        <h2>Requirements</h2>
        <div class="body-copy">{{ $inquiry->requirements }}</div>
    @endif
</body>
</html>
