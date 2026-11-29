import { escapeHtml, type IntentOption } from "@/lib/questionnaire";

export interface UserThankYouParams {
  name: string;
  phone: string;
  intent: IntentOption;
}

const INTENT_PLAIN_PHRASE: Record<IntentOption, string> = {
  "Review my existing Investments": "reviewing your existing investments",
  "Start a SIP": "starting a Systematic Investment Plan (SIP)",
  "Invest Lump-sum": "making a lump-sum investment",
  "Start SIF / AIF / PMS": "exploring SIF, AIF, or PMS solutions",
  "Start Life / Term Insurance": "starting life or term insurance coverage",
  "Nothing as of now": "getting in touch with us",
};

export function buildUserThankYouEmail({ name, phone, intent }: UserThankYouParams) {
  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const plainIntent = INTENT_PLAIN_PHRASE[intent] ?? escapeHtml(intent);
  const safePlainIntent = escapeHtml(plainIntent);

  const subject = "Thank you for reaching out to Klarity Edge LLP";
  const replyTo = "partners@klarityedgellp.com";

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #0A2540; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #0A2540; padding: 24px; text-align: center;">
        <img src="https://www.klarityedgellp.com/logo.png" alt="Klarity Edge LLP" width="56" height="56" style="display: block; margin: 0 auto 10px; object-fit: contain;" />
        <div style="font-size: 20px; font-weight: 700; letter-spacing: 0.04em; color: #ffffff;">
          KLARITY <span style="color: #F2A900;">EDGE</span> LLP
        </div>
        <div style="font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #d1d5db; margin-top: 4px;">
          Clarity Today &bull; Prosperity Tomorrow
        </div>
      </div>

      <div style="padding: 28px 24px;">
        <h2 style="color: #0A2540; margin: 0 0 16px; font-size: 22px;">Hi ${safeName},</h2>
        <p style="font-size: 15px; line-height: 1.65; margin: 0 0 14px; color: #1f2937;">
          Thank you for reaching out to Klarity Edge LLP. We have received your request regarding <strong>${safePlainIntent}</strong>.
        </p>
        <p style="font-size: 15px; line-height: 1.65; margin: 0 0 20px; color: #1f2937;">
          Our team will review your details and contact you shortly on your mobile number <strong>+91 ${safePhone}</strong>.
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin: 0;">
          Warm regards,<br />
          <strong style="color: #0A2540;">Klarity Edge LLP</strong><br />
          <span style="color: #D99700; font-size: 12px; font-weight: 600;">Clarity Today &bull; Prosperity Tomorrow</span>
        </p>
      </div>

      <div style="background-color: #F0F4F8; padding: 16px 24px; border-top: 1px solid #e5e7eb;">
        <p style="font-size: 11px; color: #6b7280; line-height: 1.5; margin: 0;">
          Mutual Fund investments are subject to market risks, read all scheme related documents carefully.
        </p>
      </div>
    </div>
  `;

  const text = [
    "KLARITY EDGE LLP",
    "Clarity Today • Prosperity Tomorrow",
    "",
    `Hi ${name},`,
    "",
    `Thank you for reaching out to Klarity Edge LLP. We have received your request regarding ${plainIntent}.`,
    `Our team will review your details and contact you shortly on your mobile number +91 ${phone}.`,
    "",
    "Warm regards,",
    "Klarity Edge LLP",
    "Clarity Today • Prosperity Tomorrow",
    "",
    "---",
    "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
  ].join("\n");

  return {
    subject,
    replyTo,
    html,
    text,
  };
}
