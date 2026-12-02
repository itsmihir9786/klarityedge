import * as z from "zod";

export const INTENT_OPTIONS = [
  "Review my existing Investments",
  "Start a SIP",
  "Invest Lump-sum",
  "Start SIF / AIF / PMS",
  "Start Life / Term Insurance",
  "Nothing as of now",
] as const;

export type IntentOption = (typeof INTENT_OPTIONS)[number];

/**
 * Normalizes an Indian mobile number by trimming, removing spaces/dashes/parentheses,
 * and stripping an optional leading +91 prefix.
 */
export function normalizeIndianPhone(raw: string): string {
  const compact = raw.trim().replace(/[\s\-().]/g, "");
  if (compact.startsWith("+91")) {
    return compact.slice(3);
  }
  return compact;
}

/**
 * Strips ASCII control characters (except newlines/tabs for message) and trims whitespace.
 */
export function sanitizeText(value: string, preserveNewlines = false): string {
  const cleaned = preserveNewlines
    ? value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    : value.replace(/[\x00-\x1F\x7F]/g, " ");
  return cleaned.trim();
}

export const fullNameSchema = z
  .string()
  .transform((val) => sanitizeText(val))
  .pipe(
    z
      .string()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(120, "Full name must be 120 characters or fewer.")
  );

export const emailSchema = z
  .string()
  .transform((val) => sanitizeText(val).toLowerCase())
  .pipe(
    z
      .string()
      .email("Please enter a valid email address.")
      .max(255, "Email address must be 255 characters or fewer.")
  );

export const phoneSchema = z
  .string()
  .transform((val) => normalizeIndianPhone(val))
  .pipe(
    z
      .string()
      .regex(
        /^[6-9]\d{9}$/,
        "Please enter a valid 10-digit Indian mobile number starting with 6-9."
      )
  );

export const intentSchema = z.enum(INTENT_OPTIONS, {
  message: "Please select what you would like to do.",
});

export const messageSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => sanitizeText(val, true))
  .pipe(
    z
      .string()
      .max(1000, "Feedback / queries must be 1000 characters or fewer.")
  );

export const sourceSchema = z
  .string()
  .optional()
  .transform((val) => {
    const cleaned = sanitizeText(val ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
    return cleaned ? cleaned.slice(0, 100) : "questionnaire";
  });

export const utmSchema = z
  .record(z.string(), z.string())
  .optional()
  .default({})
  .transform((record) => {
    const allowedKeys = new Set([
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
    ]);
    const sanitized: Record<string, string> = {};
    for (const [key, val] of Object.entries(record)) {
      if (!allowedKeys.has(key)) continue;
      const cleaned = sanitizeText(val).slice(0, 100);
      if (cleaned) {
        sanitized[key] = cleaned;
      }
    }
    return sanitized;
  });

export const questionnaireSchema = z.object({
  name: fullNameSchema,
  email: emailSchema,
  phone: phoneSchema,
  intent: intentSchema,
  message: messageSchema,
  source: sourceSchema,
  utm: utmSchema,
  // Honeypot field: must remain empty
  website: z.string().optional().default(""),
});

export type QuestionnaireInput = z.input<typeof questionnaireSchema>;
export type QuestionnaireData = z.output<typeof questionnaireSchema>;

export function getThankYouOpeningMessage(
  intent: IntentOption,
  message?: string | null
): string {
  const hasMessage = Boolean(message && message.trim().length > 0);
  if (intent === "Nothing as of now" && hasMessage) {
    return "Thank you for reaching out to Klarity Edge LLP. We have received your feedback.";
  }
  return "Thank you for reaching out to Klarity Edge LLP. We have received your request regarding getting in touch with us.";
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
