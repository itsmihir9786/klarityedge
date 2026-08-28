import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { sendWelcomeEmailViaGmail } from "../src/utils/mailer";

async function testGmailToAllLeads() {
  console.log("=== Gmail Test Script - All Leads ===\n");

  // 1. Check database connection
  console.log("1. Testing database connection...");
  try {
    const count = await prisma.lead.count();
    console.log(`   ✓ Database connected. Total leads: ${count}\n`);
  } catch (error) {
    console.error("   ✗ Database connection failed:", error);
    process.exit(1);
  }

  // 2. Fetch all leads
  console.log("2. Fetching all leads...");
  let leads;
  try {
    leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" }
    });

    if (!leads || leads.length === 0) {
      console.log("   ℹ No leads found in database.");
      process.exit(0);
    }

    console.log(`   ✓ Found ${leads.length} lead(s)\n`);
  } catch (error) {
    console.error("   ✗ Failed to fetch leads:", error);
    process.exit(1);
  }

  // 3. Send test email to each lead
  console.log("3. Sending test emails via Titan SMTP / Unified Mailer...\n");
  
  let successCount = 0;
  let failCount = 0;

  for (const lead of leads) {
    console.log(`--- Sending to: ${lead.email} (${lead.fullname}) ---`);
    
    const result = await sendWelcomeEmailViaGmail(lead.email, lead.fullname);
    
    if (result.success) {
      successCount++;
      console.log(`   ✓ Email sent successfully\n`);
    } else {
      failCount++;
      console.error(`   ✗ Email failed: ${result.error}\n`);
    }
  }

  // 4. Summary
  console.log("=== Summary ===");
  console.log(`Total leads: ${leads.length}`);
  console.log(`Successful sends: ${successCount}`);
  console.log(`Failed sends: ${failCount}`);
  console.log("================");

  await prisma.$disconnect();
}

testGmailToAllLeads().catch((error) => {
  console.error("Unexpected error:", error);
  process.exit(1);
});
