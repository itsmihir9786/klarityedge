export const WHATSAPP_CONFIG = {
  number: "919137393038",
  prefilledMessage:
    "Hi Klarity Edge, I would like to know more about your investment advisory services.",
} as const;

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_CONFIG.number}?text=${encodeURIComponent(
  WHATSAPP_CONFIG.prefilledMessage
)}`;

export const PARTNERS_EMAIL = "partners@klarityedgellp.com";
