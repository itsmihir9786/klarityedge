import { sendEmail } from "@/lib/email";
import { ARN_LABEL } from "@/config/credentials";

/**
 * Sends a welcome email to a new lead/user using the centralized email utility (Titan SMTP / Resend).
 * 
 * @param toEmail - Recipient email address
 * @param name - Recipient name for personalization
 * @returns Promise with success status and error details if failed
 */
export async function sendWelcomeEmail(toEmail: string, name: string): Promise<{ success: boolean; error?: string }> {
  try {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #0A2540;">
        <h1 style="color: #0ea5e9;">Klarity Edge</h1>
        <h2>Welcome aboard, ${name}!</h2>
        <p>We're excited to have you with us. What can we help you with today?</p>
        <p>Reply to this email or reach out anytime. Our team is reviewing your request and will be in touch shortly to help you start your SIP investment journey.</p>
        <br/>
        <p>Best regards,</p>
        <p><strong>The Klarity Edge Team</strong></p>
        <p style="font-size: 11px; color: #6b7280; margin-top: 16px;">${ARN_LABEL}<br>Mutual Fund investments are subject to market risks, read all scheme related documents carefully.</p>
      </div>
    `;

    const result = await sendEmail({
      to: toEmail,
      subject: "Welcome to KlarityEdge!",
      html,
    });

    if (!result.success) {
      console.error(`[Mailer] Failed to send welcome email to ${toEmail}:`, result.error);
      return { success: false, error: result.error };
    }

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred while sending welcome email";
    console.error(`[Mailer] Unexpected error sending welcome email to ${toEmail}:`, errorMessage);
    return { success: false, error: errorMessage };
  }
}

// Backward-compatible alias for existing scripts
export const sendWelcomeEmailViaGmail = sendWelcomeEmail;

