<!doctype html>
<html lang="en">
<body style="margin:0;background:#f4f5f2;color:#1b2922;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f5f2;padding:32px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:12px;">
                    <tr>
                        <td style="padding:40px 36px;">
                            <p style="margin:0 0 24px;color:#a95e38;font-size:13px;font-weight:bold;letter-spacing:2px;">KYENO</p>
                            <h1 style="margin:0 0 24px;color:#1b2922;font-size:28px;line-height:1.25;">Hello {{ $inquiry->full_name }},</h1>
                            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Thank you for reaching out to KYENODEV!</p>
                            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Your project inquiry has been successfully submitted and received. I have been notified of your inquiry and will review the details.</p>

                            <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;margin:0 0 28px;background:#f8f4ec;border-radius:8px;">
                                <tr>
                                    <td style="padding:20px 22px;">
                                        <p style="margin:0 0 10px;color:#a95e38;font-size:13px;font-weight:bold;letter-spacing:1px;">REFERENCE NUMBER</p>
                                        <p style="margin:0;color:#1b2922;font-family:Consolas,Monaco,monospace;font-size:17px;font-weight:bold;word-break:break-word;">{{ $inquiry->reference }}</p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 28px;font-size:16px;line-height:1.6;">I appreciate your interest and will get back to you as soon as possible.</p>
                            <p style="margin:0 0 28px;font-size:15px;line-height:1.6;">If you have any follow-up questions or additional information, feel free to reply to this email.</p>
                            <p style="margin:0;font-size:15px;line-height:1.6;">Best regards,<br><strong>KYENODEV</strong></p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
