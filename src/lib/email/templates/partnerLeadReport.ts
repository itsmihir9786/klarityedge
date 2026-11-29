import { escapeHtml, type IntentOption } from "@/lib/questionnaire";

export interface PartnerLeadReportParams {
  leadId: string;
  submittedAt: Date;
  consentAt: Date;
  name: string;
  email: string;
  phone: string;
  intent: IntentOption;
  message: string | null;
  source: string;
  utmParams: Record<string, string>;
}

function formatIstDateTime(date: Date): string {
  return `${date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  })} IST`;
}

export function buildPartnerLeadReportEmail(params: PartnerLeadReportParams) {
  const {
    leadId,
    submittedAt,
    consentAt,
    name,
    email,
    phone,
    intent,
    message,
    source,
    utmParams,
  } = params;

  const isQr = source.trim().toLowerCase() === "qr";
  const subject = `${isQr ? "[QR] " : ""}New Lead: ${name} - ${intent}`;
  const replyTo = email;

  const submittedIst = formatIstDateTime(submittedAt);
  const consentIst = formatIstDateTime(consentAt);

  const utmEntries = Object.entries(utmParams).filter(([, value]) => value.trim().length > 0);
  const utmSummary =
    utmEntries.length > 0
      ? utmEntries.map(([key, value]) => `${key}=${value}`).join(", ")
      : "None";

  const cleanMessage = message && message.trim().length > 0 ? message.trim() : null;

  const safeLeadId = escapeHtml(leadId);
  const safeSubmittedIst = escapeHtml(submittedIst);
  const safeConsentIst = escapeHtml(consentIst);
  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const safeEmail = escapeHtml(email);
  const safeIntent = escapeHtml(intent);
  const safeSource = escapeHtml(source);
  const safeUtmSummary = escapeHtml(utmSummary);
  const safeMessageHtml = cleanMessage
    ? escapeHtml(cleanMessage).replace(/\r?\n/g, "<br />")
    : "Not provided";

  const telHref = `tel:+91${safePhone}`;
  const waHref = `https://wa.me/91${safePhone}`;
  const mailtoHref = `mailto:${encodeURIComponent(email)}`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #0A2540; max-width: 640px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #0A2540; padding: 20px 24px; border-bottom: 4px solid #F2A900;">
        <h2 style="margin: 0; color: #ffffff; font-size: 20px;">
          ${isQr ? '<span style="color: #F2A900;">[QR]</span> ' : ""}New Questionnaire Lead
        </h2>
        <p style="margin: 6px 0 0; color: #d1d5db; font-size: 13px;">
          Submitted via Klarity Edge LLP (/start)
        </p>
      </div>

      <div style="padding: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tbody>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; width: 170px; color: #4b5563;">Lead ID</td>
              <td style="padding: 10px 8px; font-family: monospace; font-size: 13px;">${safeLeadId}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; color: #4b5563;">Date / Time (IST)</td>
              <td style="padding: 10px 8px;">${safeSubmittedIst}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; color: #4b5563;">Name</td>
              <td style="padding: 10px 8px; font-weight: bold;">${safeName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; color: #4b5563;">Mobile</td>
              <td style="padding: 10px 8px;">
                <a href="${telHref}" style="color: #0A2540; font-weight: bold; text-decoration: underline;">+91 ${safePhone}</a>
                &nbsp;|&nbsp;
                <a href="${waHref}" style="color: #16a34a; font-weight: bold; text-decoration: underline;">WhatsApp</a>
              </td>
            </tr>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; color: #4b5563;">Email</td>
              <td style="padding: 10px 8px;">
                <a href="${mailtoHref}" style="color: #0A2540; text-decoration: underline;">${safeEmail}</a>
              </td>
            </tr>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; color: #4b5563;">I want to</td>
              <td style="padding: 10px 8px; color: #D99700; font-weight: bold;">${safeIntent}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; vertical-align: top; color: #4b5563;">Feedback / Queries</td>
              <td style="padding: 10px 8px; line-height: 1.5;">${safeMessageHtml}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 10px 8px; font-weight: bold; color: #4b5563;">Source &amp; UTM</td>
              <td style="padding: 10px 8px;">
                <strong>Source:</strong> ${safeSource}<br />
                <strong>UTM Params:</strong> ${safeUtmSummary}
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 8px; font-weight: bold; color: #4b5563;">Consent</td>
              <td style="padding: 10px 8px;">Agreed (${safeConsentIst})</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  const text = [
    `${isQr ? "[QR] " : ""}New Questionnaire Lead`,
    "========================================",
    `Lead ID:            ${leadId}`,
    `Date / Time (IST):  ${submittedIst}`,
    `Name:               ${name}`,
    `Mobile (tel):       tel:+91${phone}`,
    `Mobile (WhatsApp):  https://wa.me/91${phone}`,
    `Email:              ${email}`,
    `I want to:          ${intent}`,
    `Feedback / Queries: ${cleanMessage ?? "Not provided"}`,
    `Source:             ${source}`,
    `UTM Params:         ${utmSummary}`,
    `Consent Timestamp:  ${consentIst}`,
  ].join("\n");

  return {
    subject,
    replyTo,
    html,
    text,
  };
}
