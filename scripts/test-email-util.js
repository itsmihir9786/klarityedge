require('dotenv').config();
const { sendEmail } = require('../src/lib/email');

async function testSendEmail() {
  console.log("Testing sendEmail utility...");
  const result = await sendEmail({
    to: process.env.TEAM_NOTIFICATION_EMAIL || 'tokemihir@gmail.com',
    subject: "Klarity Edge Test Email Verification",
    html: "<h2>Email Test Successful!</h2><p>Your email sending module in Klarity Edge is working correctly.</p>"
  });
  console.log("Result:", result);
}

testSendEmail();
