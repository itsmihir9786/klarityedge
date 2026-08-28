require('dotenv').config();
const { Resend } = require('resend');
const nodemailer = require('nodemailer');

async function testBoth() {
  console.log("=== Testing Resend ===");
  console.log("RESEND_API_KEY:", process.env.RESEND_API_KEY ? "Present" : "Missing");
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const resData = await resend.emails.send({
        from: 'onboarding@resend.dev', // Resend default testing domain
        to: process.env.TEAM_NOTIFICATION_EMAIL || 'tokemihir@gmail.com',
        subject: 'Test Email via Resend',
        html: '<p>Testing Resend API</p>',
      });
      console.log("Resend Result:", resData);
    } catch (err) {
      console.error("Resend Error:", err);
    }
  }

  console.log("\n=== Testing Nodemailer Gmail ===");
  const cleanPass = (process.env.GMAIL_PASS || '').replace(/\s+/g, '');
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: cleanPass,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: `"Klarity Edge LLP" <${process.env.GMAIL_USER}>`,
      to: process.env.TEAM_NOTIFICATION_EMAIL || 'tokemihir@gmail.com',
      subject: 'Test Email via Gmail SMTP',
      html: '<p>Testing Gmail SMTP</p>',
    });
    console.log("Nodemailer Gmail Result:", info.messageId);
  } catch (err) {
    console.error("Nodemailer Gmail Error:", err);
  }
}

testBoth();
