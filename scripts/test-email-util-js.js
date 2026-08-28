require('dotenv').config();
const nodemailer = require('nodemailer');
const { Resend } = require('resend');

function getGmailTransporter() {
  const user = process.env.GMAIL_USER ? process.env.GMAIL_USER.trim() : '';
  const rawPass = process.env.GMAIL_PASS || '';
  const pass = rawPass.replace(/\s+/g, '');

  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 5000,
  });
}

async function sendEmail({ to, subject, html }) {
  const gmailUser = process.env.GMAIL_USER ? process.env.GMAIL_USER.trim() : '';
  const resendApiKey = process.env.RESEND_API_KEY ? process.env.RESEND_API_KEY.trim() : '';

  const withTimeout = (promise, ms = 6000) => {
    return Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Email request timed out after ${ms}ms`)), ms)
      ),
    ]);
  };

  const transporter = getGmailTransporter();
  if (transporter && gmailUser) {
    try {
      const info = await withTimeout(
        transporter.sendMail({
          from: `"Klarity Edge LLP" <${gmailUser}>`,
          to,
          subject,
          html,
        }),
        6000
      );
      console.log(`[Email] Successfully sent via Gmail SMTP to ${to} (ID: ${info.messageId})`);
      return { success: true, provider: 'gmail', messageId: info.messageId };
    } catch (gmailError) {
      console.warn(`[Email] Gmail SMTP attempt failed: ${gmailError.message || gmailError}`);
    }
  }

  if (resendApiKey && !resendApiKey.startsWith('re_123456789')) {
    try {
      const resend = new Resend(resendApiKey);
      const resendResult = await withTimeout(
        resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
          to,
          subject,
          html,
        }),
        6000
      );

      if (!resendResult.error && resendResult.data) {
        console.log(`[Email] Successfully sent via Resend to ${to} (ID: ${resendResult.data.id})`);
        return { success: true, provider: 'resend', messageId: resendResult.data.id };
      }
      console.error(`[Email] Resend failed:`, resendResult.error);
    } catch (resendError) {
      console.error(`[Email] Resend attempt failed: ${resendError.message || resendError}`);
    }
  }

  return { success: false, error: 'All email options failed.' };
}

(async () => {
  console.log("Starting quick email test...");
  const res = await sendEmail({
    to: process.env.TEAM_NOTIFICATION_EMAIL || 'tokemihir@gmail.com',
    subject: "Klarity Edge Direct JS Email Test",
    html: "<h1>Success!</h1><p>Email delivery works.</p>"
  });
  console.log("Final Result:", res);
  process.exit(0);
})();
