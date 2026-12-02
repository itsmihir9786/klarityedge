import assert from "node:assert/strict";
import {
  buildUserThankYouEmail,
  buildPartnerLeadReportEmail,
} from "../src/lib/email/templates";
import { questionnaireSchema } from "../src/lib/questionnaire";
import { ARN_LABEL } from "../src/config/credentials";

// 1. User thank-you email: default wording when user picked any "I want to" option
const defaultEmail = buildUserThankYouEmail({
  name: "Aarav Sharma",
  phone: "9876543210",
  intent: "Start a SIP",
  message: "Interested in monthly SIP",
});

assert.equal(defaultEmail.subject, "Thank you for reaching out to Klarity Edge LLP");
assert.equal(defaultEmail.replyTo, "partners@klarityedgellp.com");
assert.ok(
  defaultEmail.html.includes(
    "Thank you for reaching out to Klarity Edge LLP. We have received your request regarding getting in touch with us."
  ),
  "HTML thank-you email must include exact default opening sentence"
);
assert.ok(
  defaultEmail.text.includes(
    "Thank you for reaching out to Klarity Edge LLP. We have received your request regarding getting in touch with us."
  ),
  "Text thank-you email must include exact default opening sentence"
);
assert.ok(defaultEmail.html.includes("Hi Aarav Sharma,"), "HTML must greet by name");
assert.ok(defaultEmail.html.includes("+91 9876543210"), "HTML must include mobile number");
assert.ok(defaultEmail.html.includes(ARN_LABEL), "HTML footer must include ARN Number");
assert.ok(defaultEmail.text.includes(ARN_LABEL), "Text footer must include ARN Number");
assert.ok(!defaultEmail.html.includes("Lead ID"), "User email must not leak Lead ID");
assert.ok(!defaultEmail.text.includes("UTM Params"), "User email must not leak UTM params");

// 2. User thank-you email: "Nothing as of now" WITHOUT feedback uses default wording
const nothingNoFeedbackEmail = buildUserThankYouEmail({
  name: "Priya",
  phone: "9876543210",
  intent: "Nothing as of now",
  message: "   ",
});
assert.ok(
  nothingNoFeedbackEmail.text.includes(
    "Thank you for reaching out to Klarity Edge LLP. We have received your request regarding getting in touch with us."
  ),
  "Nothing as of now without feedback must use default opening sentence"
);

// 3. User thank-you email: "Nothing as of now" WITH feedback uses feedback wording
const feedbackEmail = buildUserThankYouEmail({
  name: "Rohan <script>",
  phone: "9876543210",
  intent: "Nothing as of now",
  message: "Just sharing feedback on calculators.",
});
assert.ok(
  feedbackEmail.html.includes(
    "Thank you for reaching out to Klarity Edge LLP. We have received your feedback."
  ),
  "HTML thank-you email must include exact feedback sentence when Nothing as of now + message"
);
assert.ok(
  feedbackEmail.text.includes(
    "Thank you for reaching out to Klarity Edge LLP. We have received your feedback."
  ),
  "Text thank-you email must include exact feedback sentence when Nothing as of now + message"
);
assert.ok(!feedbackEmail.html.includes("<script>"), "User HTML must escape script tags");

// 4. Partner lead report email: no Consent row, includes ARN footer
const partnerEmail = buildPartnerLeadReportEmail({
  leadId: "lead-123",
  submittedAt: new Date("2026-12-01T10:00:00.000Z"),
  name: "Aarav Sharma",
  email: "aarav@example.com",
  phone: "9876543210",
  intent: "Start SIF / AIF / PMS",
  message: "Please call after 5 PM",
  source: "qr",
  utmParams: { utm_source: "qr", utm_medium: "offline" },
});
assert.equal(partnerEmail.subject, "[QR] New Lead: Aarav Sharma - Start SIF / AIF / PMS");
assert.equal(partnerEmail.replyTo, "aarav@example.com");
assert.ok(!partnerEmail.html.includes("Consent"), "Partner HTML must not contain Consent row");
assert.ok(!partnerEmail.text.includes("Consent"), "Partner text must not contain Consent Timestamp");
assert.ok(partnerEmail.html.includes(ARN_LABEL), "Partner HTML footer must include ARN Number");
assert.ok(partnerEmail.text.includes(ARN_LABEL), "Partner text footer must include ARN Number");

// 5. Questionnaire Zod schema works directly without consent field
const parsed = questionnaireSchema.safeParse({
  name: "Aarav Sharma",
  email: "Aarav@Example.com",
  phone: "+91 9876543210",
  intent: "Start a SIP",
  message: "Testing",
});
assert.equal(parsed.success, true, "Questionnaire schema must validate without consent field");

console.log("All template and questionnaire assertions passed.");
