function doPost(e) {
  let emailType = null;

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOutput({ success: false, error: "Invalid request." });
    }

    const payload = JSON.parse(e.postData.contents);
    emailType = payload.emailType;

    const expectedSecret = PropertiesService
      .getScriptProperties()
      .getProperty("INQUIRY_SECRET");

    if (!expectedSecret || typeof payload.secret !== "string" || payload.secret !== expectedSecret) {
      return jsonOutput({ success: false, emailType: emailType, error: "Unauthorized." });
    }

    if (emailType !== "owner" && emailType !== "visitor") {
      return jsonOutput({ success: false, error: "Invalid email type." });
    }

    if (
      typeof payload.to !== "string" ||
      !isValidEmail(payload.to) ||
      typeof payload.subject !== "string" ||
      !payload.subject.trim() ||
      payload.subject.length > 200 ||
      typeof payload.textBody !== "string" ||
      !payload.textBody.trim() ||
      typeof payload.htmlBody !== "string" ||
      !payload.htmlBody.trim()
    ) {
      return jsonOutput({ success: false, emailType: emailType, error: "Invalid email payload." });
    }

    const options = {
      htmlBody: payload.htmlBody
    };

    if (emailType === "visitor" && payload.attachment != null) {
      return jsonOutput({ success: false, emailType: emailType, error: "Visitor emails cannot include attachments." });
    }

    if (emailType === "owner" && payload.attachment != null) {
      const attachment = payload.attachment;
      const filename = String(attachment.filename || "").trim();
      const base64 = attachment.base64;
      const mimeType = attachment.mime_type || "application/pdf";

      if (
        typeof base64 !== "string" ||
        !base64.trim() ||
        !filename ||
        mimeType !== "application/pdf"
      ) {
        return jsonOutput({ success: false, emailType: emailType, error: "Invalid PDF attachment." });
      }

      let bytes;
      try {
        bytes = Utilities.base64Decode(base64);
      } catch (attachmentError) {
        return jsonOutput({ success: false, emailType: emailType, error: "Invalid PDF attachment." });
      }

      options.attachments = [
        Utilities.newBlob(bytes, "application/pdf", filename)
      ];
    }

    GmailApp.sendEmail(
      payload.to.trim(),
      payload.subject.trim(),
      payload.textBody,
      options
    );

    return jsonOutput({
      success: true,
      emailType: emailType,
      message: emailType === "owner"
        ? "Owner notification sent."
        : "Visitor confirmation sent."
    });
  } catch (error) {
    // Never log or return the secret, email bodies, recipients, or inquiry details.
    return jsonOutput({
      success: false,
      emailType: emailType,
      error: "Unable to send the requested email."
    });
  }
}

function isValidEmail(value) {
  return typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function jsonOutput(result) {
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
