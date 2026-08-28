require('dotenv').config();
const nodemailer = require('nodemailer');

async function testGmail() {
  console.log("Testing Gmail SMTP...");
  console.log("GMAIL_USER:", process.env.GMAIL_USER);
  console.log("GMAIL_PASS length:", process.env.GMAIL_PASS ? process.env.GMAIL_PASS.length : 0);
  
  // Test 1: As configured in email.ts
  console.log("\n--- Test 1: service: 'gmail' with original pass string ---");
  const transporter1 = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  try {
    const info = await transporter1.sendMail({
      from: `"Klarity Edge LLP" <${process.env.GMAIL_USER}>`,
      to: process.env.TEAM_NOTIFICATION_EMAIL || process.env.GMAIL_USER,
      subject: "Test Email 1 from Klarity Edge",
      html: "<p>This is a test email 1 from diagnostic script.</p>",
    });
    console.log("Test 1 SUCCESS! Message ID:", info.messageId);
  } catch (err) {
    console.error("Test 1 FAILED:", err.message);
  }

  // Test 2: Stripping spaces from GMAIL_PASS
  console.log("\n--- Test 2: explicit smtp.gmail.com:465 with spaces stripped ---");
  const cleanPass = (process.env.GMAIL_PASS || '').replace(/\s+/g, '');
  const transporter2 = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.GMAIL_USER,
      pass: cleanPass,
    },
  });

  try {
    const info = await transporter2.sendMail({
      from: `"Klarity Edge LLP" <${process.env.GMAIL_USER}>`,
      to: process.env.TEAM_NOTIFICATION_EMAIL || process.env.GMAIL_USER,
      subject: "Test Email 2 from Klarity Edge",
      html: "<p>This is a test email 2 from diagnostic script.</p>",
    });
    console.log("Test 2 SUCCESS! Message ID:", info.messageId);
  } catch (err) {
    console.error("Test 2 FAILED:", err.message);
  }
}

testGmail();
