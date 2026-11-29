import nodemailer from "nodemailer";
import { Resend } from "resend";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  success: boolean;
  provider?: "smtp" | "resend" | "dry-run";
  messageId?: string;
  dryRun?: boolean;
  error?: string;
}

function getSmtpTransporter() {
  const user = process.env.TITAN_EMAIL?.trim();
  const pass = process.env.TITAN_EMAIL_PASSWORD?.trim();

  if (!user || !pass) {
    return null;
  }

  // Active verified SMTP relay for GoDaddy/Titan mailbox (smtpout.secureserver.net : 465 SSL/TLS)
  // Note: smtp.titan.email was previously tested but returned '535 authentication failed' for this account.
  return nodemailer.createTransport({
    host: "smtpout.secureserver.net",
    port: 465,
    secure: true,
    auth: {
      user,
      pass,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 15000,
  });
}

export const sendEmail = async ({
  to,
  subject,
  html,
  text,
  replyTo,
}: SendEmailOptions): Promise<SendEmailResult> => {
  if (process.env.EMAIL_DRY_RUN?.trim().toLowerCase() === "true") {
    console.log("[Email][DRY_RUN] Email suppressed:", {
      to,
      replyTo: replyTo || null,
      subject,
      textPreview: text ? text.slice(0, 300) : "(html-only)",
    });
    return {
      success: true,
      provider: "dry-run",
      messageId: "dry-run",
      dryRun: true,
    };
  }

  const titanEmail = process.env.TITAN_EMAIL?.trim();
  const titanPassword = process.env.TITAN_EMAIL_PASSWORD?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  // Helper with 25-second timeout race condition guard
  const withTimeout = <T>(promise: Promise<T>, ms: number = 25000): Promise<T> => {
    return Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Email request timed out after ${ms}ms`)), ms)
      ),
    ]);
  };

  // 1. Try Primary SMTP (smtpout.secureserver.net) first if configured
  if (titanEmail && titanPassword) {
    const transporter = getSmtpTransporter();
    if (transporter) {
      try {
        const info = await withTimeout(
          transporter.sendMail({
            from: `"Klarity Edge LLP" <${titanEmail}>`,
            to,
            ...(replyTo ? { replyTo } : {}),
            subject,
            ...(text ? { text } : {}),
            html,
          }),
          15000
        );
        console.log(
          `[Email] Successfully sent via SMTP (smtpout.secureserver.net) to ${to} (Message ID: ${info.messageId})`
        );
        return { success: true, provider: "smtp", messageId: info.messageId };
      } catch (smtpError: unknown) {
        const message = smtpError instanceof Error ? smtpError.message : String(smtpError);
        console.error(`[Email] Primary SMTP send failed for ${to}:`, message);
        if (smtpError instanceof Error && smtpError.stack) {
          console.error(`[Email] SMTP error stack:`, smtpError.stack);
        }
      }
    }
  } else {
    console.warn("[Email] SMTP credentials missing (TITAN_EMAIL or TITAN_EMAIL_PASSWORD not set).");
  }

  // 2. Fallback to Resend if configured and valid API key exists
  if (resendApiKey && !resendApiKey.startsWith("re_123456789")) {
    try {
      const resend = new Resend(resendApiKey);
      const resendResult = await withTimeout(
        resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
          to,
          ...(replyTo ? { replyTo } : {}),
          subject,
          ...(text ? { text } : {}),
          html,
        }),
        15000
      );

      if (!resendResult.error && resendResult.data) {
        console.log(
          `[Email] Successfully sent via Resend fallback to ${to} (ID: ${resendResult.data.id})`
        );
        return { success: true, provider: "resend", messageId: resendResult.data.id };
      }
      console.error(`[Email] Resend fallback failed:`, resendResult.error);
    } catch (resendError: unknown) {
      const message = resendError instanceof Error ? resendError.message : String(resendError);
      console.error(`[Email] Resend fallback attempt failed:`, message);
    }
  }

  console.error(
    `[Email] Delivery failed: Could not send email to ${to}. All configured providers failed or credentials are missing.`
  );
  return { success: false, error: "Email service delivery failed on all configured providers." };
};
