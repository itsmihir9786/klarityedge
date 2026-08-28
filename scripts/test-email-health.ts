import "dotenv/config";
import { sendEmail } from "../src/lib/email";

async function checkEmailHealth() {
  console.log("=== Klarity Edge Email Pipeline Health Check ===");
  console.log(`TITAN_EMAIL: ${process.env.TITAN_EMAIL ? process.env.TITAN_EMAIL : "[NOT SET]"}`);
  console.log(`TITAN_EMAIL_PASSWORD: ${process.env.TITAN_EMAIL_PASSWORD ? "[CONFIGURED]" : "[NOT SET]"}`);
  console.log(`RESEND_API_KEY: ${process.env.RESEND_API_KEY ? "[CONFIGURED]" : "[NOT SET]"}`);
  console.log(`TEAM_NOTIFICATION_EMAIL: ${process.env.TEAM_NOTIFICATION_EMAIL || "partners@klarityedgellp.com"}`);

  const recipient = process.env.TEAM_NOTIFICATION_EMAIL || "partners@klarityedgellp.com";
  const currentTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

  console.log(`\nSending health-check email to ${recipient}...`);

  const result = await sendEmail({
    to: recipient,
    subject: `Email System Health Check - ${currentTime}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #0A2540;">Klarity Edge LLP — Email System Health Check</h2>
        <p>This email confirms that the primary SMTP email sending pipeline via <strong>smtpout.secureserver.net (port 465 SSL/TLS)</strong> is fully operational.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="color: #666; font-size: 13px;">Timestamp (IST): ${currentTime}</p>
      </div>
    `,
  });

  console.log("\n=== Health Check Result ===");
  console.log(JSON.stringify(result, null, 2));

  if (result.success) {
    console.log("\n✓ Email service is healthy and functional.");
    process.exit(0);
  } else {
    console.error("\n✗ Email service failed to deliver.");
    process.exit(1);
  }
}

checkEmailHealth().catch((err) => {
  console.error("Fatal error during health check:", err);
  process.exit(1);
});
