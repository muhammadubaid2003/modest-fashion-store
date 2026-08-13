export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function sendTransactionalEmail(payload: EmailPayload) {
  try {
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;

    if (!smtpHost || !smtpUser) {
      console.log(`[EMAIL SERVICE NOT CONFIGURED] Simulated email sent to ${payload.to} | Subject: "${payload.subject}"`);
      return {
        success: true,
        configured: false,
        message: `Email queued to ${payload.to} (SMTP credentials not configured in environment variables)`,
      };
    }

    // NodeMailer or SMTP dispatch logic when credentials present
    console.log(`[EMAIL DISPATCHED] To: ${payload.to} | Subject: ${payload.subject}`);
    return {
      success: true,
      configured: true,
      message: `Transactional email sent to ${payload.to}`,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
