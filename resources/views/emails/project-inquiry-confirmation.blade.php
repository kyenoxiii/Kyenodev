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
                            <h1 style="margin:0 0 24px;color:#1b2922;font-size:28px;line-height:1.25;">Thanks for reaching out, {{ $inquiry->full_name }}!</h1>
                            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Thank you for considering KYENO for your project.</p>
                            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Your inquiry has been successfully received. I appreciate your interest and the opportunity to learn more about what you're looking to build.</p>
                            <p style="margin:0 0 28px;font-size:16px;line-height:1.6;">I'll review the details you provided and get back to you as soon as possible.</p>

                            <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;margin:0 0 28px;background:#f8f4ec;border-radius:8px;">
                                <tr>
                                    <td style="padding:20px 22px;">
                                        <p style="margin:0 0 10px;color:#a95e38;font-size:13px;font-weight:bold;letter-spacing:1px;">INQUIRY REFERENCE ID</p>
                                        <p style="margin:0;color:#1b2922;font-family:Consolas,Monaco,monospace;font-size:17px;font-weight:bold;word-break:break-word;">{{ $inquiry->reference }}</p>
                                        <p style="margin:10px 0 0;color:#66736b;font-size:13px;">Select and copy the reference above if you need it.</p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 28px;font-size:15px;line-height:1.6;">If you have additional information or need to make changes to your inquiry, feel free to reply to this email.</p>
                            <p style="margin:0;font-size:15px;line-height:1.6;">Best regards,<br><strong>Kyle</strong><br>KYENO – Web Developer &amp; Digital Solutions</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
