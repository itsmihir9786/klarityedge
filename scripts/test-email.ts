import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { Resend } from "resend";

async function testEmailSend() {
  console.log("=== Email Test Script ===\n");

  // 1. Check database connection
  console.log("1. Testing database connection...");
  try {
    const count = await prisma.lead.count();
    console.log(`   ✓ Database connected. Total leads: ${count}\n`);
  } catch (error) {
    console.error("   ✗ Database connection failed:", error);
    process.exit(1);
  }

  // 2. Fetch most recent lead
  console.log("2. Fetching most recent lead...");
  let recentLead;
  try {
    recentLead = await prisma.lead.findFirst({
      orderBy: { createdAt: "desc" }
    });

    if (!recentLead) {
      console.log("   ℹ No leads found in database. Cannot send test email.");
      console.log("   Please submit a lead through the contact form first.");
      process.exit(0);
    }

    console.log(`   ✓ Found lead: ${recentLead.fullname} (${recentLead.email})\n`);
  } catch (error) {
    console.error("   ✗ Failed to fetch lead:", error);
    process.exit(1);
  }

  // 3. Send welcome email
  console.log("3. Sending welcome email...");
  const resend = new Resend(process.env.RESEND_API_KEY || "re_mock_key");

  if (!process.env.RESEND_API_KEY) {
    console.log("   ℹ RESEND_API_KEY not set in .env file.");
    console.log("   Please add your Resend API key to test email sending.");
    process.exit(0);
  }

  try {
    const result = await resend.emails.send({
      from: "Klarity Edge <onboarding@resend.dev>",
      to: recentLead.email,
      subject: "Welcome to KlarityEdge!",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0ea5e9;">Klarity Edge</h1>
          <h2>Welcome aboard, ${recentLead.fullname}!</h2>
          <p>We're excited to have you with us. What can we help you with today?</p>
          <p>Reply to this email or reach out anytime. Our team is reviewing your request and will be in touch shortly to help you start your SIP investment journey.</p>
          <br/>
          <p>Best regards,</p>
          <p><strong>The Klarity Edge Team</strong></p>
        </div>
      `,
    });

    // Log complete raw response
    console.log("   Raw Resend API Response:", JSON.stringify(result, null, 2));

    // Check for error in response body
    if (result.error) {
      console.error("   ✗ Resend returned an error in the response:");
      console.error(`      Error: ${JSON.stringify(result.error)}`);
      process.exit(1);
    }

    // Only report success if we have a real email ID
    if (result.data?.id) {
      console.log(`   ✓ Email sent successfully!`);
      console.log(`   Email ID: ${result.data.id}\n`);
    } else {
      console.error("   ✗ Email send failed - no email ID returned in response");
      console.error("   This may indicate an issue with the Resend API or credentials");
      process.exit(1);
    }
  } catch (error) {
    console.error("   ✗ Failed to send email:");
    if (error instanceof Error) {
      console.error(`      Error: ${error.message}`);
      console.error(`      This could be due to:`);
      console.error(`      - Invalid RESEND_API_KEY`);
      console.error(`      - Resend free-tier restrictions`);
      console.error(`      - Network connectivity issues`);
    } else {
      console.error(`      Unknown error: ${error}`);
    }
    process.exit(1);
  }

  console.log("=== Test Complete ===");
  await prisma.$disconnect();
}

testEmailSend().catch((error) => {
  console.error("Unexpected error:", error);
  process.exit(1);
});
