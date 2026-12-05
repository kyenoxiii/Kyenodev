@php
    $service = implode(' — ', array_filter([
        $inquiry->service_category,
        $inquiry->specific_service ?: $inquiry->custom_service,
    ]));
    $submittedAt = $inquiry->created_at->copy()
        ->timezone('Asia/Manila')
        ->format('F j, Y \a\t g:i A');
@endphp
<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background-color:#f2f4f2;color:#25332d;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#f2f4f2;">
        <tr>
            <td align="center" style="padding:28px 12px;">
                <table role="presentation" width="680" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:680px;background-color:#ffffff;border:1px solid #dfe5e0;border-radius:12px;">
                    <tr>
                        <td style="padding:28px 32px;background-color:#183d32;border-radius:12px 12px 0 0;">
                            <p style="margin:0 0 18px;color:#f1c49e;font-size:13px;font-weight:bold;letter-spacing:3px;">KYENO</p>
                            <h1 style="margin:0 0 16px;color:#ffffff;font-size:25px;line-height:1.3;">New Project Inquiry</h1>
                            <p style="margin:0 0 6px;color:#ffffff;font-size:14px;line-height:1.5;"><strong>Reference:</strong> {{ $inquiry->reference }}</p>
                            <p style="margin:0;color:#dce7df;font-size:13px;line-height:1.5;">Submitted {{ $submittedAt }} (Asia/Manila)</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px 32px 32px;">
                            <h2 style="margin:0 0 12px;color:#183d32;font-size:17px;line-height:1.4;">Client Information</h2>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border:1px solid #e3e8e4;border-radius:8px;">
                                @foreach ([
                                    'Full name' => $inquiry->full_name,
                                    'Email' => $inquiry->email,
                                    'Contact number' => $inquiry->contact_number,
                                    'Company' => $inquiry->company,
                                ] as $label => $value)
                                    @if (filled($value))
                                        <tr>
                                            <td width="30%" style="width:30%;padding:11px 14px;border-bottom:1px solid #e8ece9;color:#66736b;font-size:13px;font-weight:bold;vertical-align:top;">{{ $label }}</td>
                                            <td style="padding:11px 14px;border-bottom:1px solid #e8ece9;color:#25332d;font-size:14px;line-height:1.5;overflow-wrap:anywhere;">{{ $value }}</td>
                                        </tr>
                                    @endif
                                @endforeach
                            </table>

                            <h2 style="margin:28px 0 12px;color:#183d32;font-size:17px;line-height:1.4;">Project Details</h2>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border:1px solid #e3e8e4;border-radius:8px;">
                                @foreach ([
                                    'Inquiry type' => $inquiry->inquiry_type,
                                    'Service' => $service,
                                    'Project title' => $inquiry->project_title,
                                    'Budget' => $inquiry->budget,
                                    'Timeline' => $inquiry->timeline,
                                ] as $label => $value)
                                    @if (filled($value))
                                        <tr>
                                            <td width="30%" style="width:30%;padding:11px 14px;border-bottom:1px solid #e8ece9;color:#66736b;font-size:13px;font-weight:bold;vertical-align:top;">{{ $label }}</td>
                                            <td style="padding:11px 14px;border-bottom:1px solid #e8ece9;color:#25332d;font-size:14px;line-height:1.5;overflow-wrap:anywhere;">{{ $value }}</td>
                                        </tr>
                                    @endif
                                @endforeach
                            </table>

                            @if (filled($inquiry->description))
                                <h2 style="margin:28px 0 12px;color:#183d32;font-size:17px;line-height:1.4;">Project Description</h2>
                                <div style="padding:16px;border:1px solid #e3e8e4;border-radius:8px;color:#25332d;font-size:14px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;">{{ $inquiry->description }}</div>
                            @endif

                            @if (filled($inquiry->requirements))
                                <h2 style="margin:24px 0 12px;color:#183d32;font-size:17px;line-height:1.4;">Additional Requirements</h2>
                                <div style="padding:16px;border:1px solid #e3e8e4;border-radius:8px;color:#25332d;font-size:14px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;">{{ $inquiry->requirements }}</div>
                            @endif
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 32px;border-top:1px solid #e3e8e4;color:#66736b;font-size:12px;line-height:1.5;">KYENO · Project inquiry notification</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
