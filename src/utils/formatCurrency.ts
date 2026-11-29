/**
 * Format a number as Indian currency (₹1,23,456)
 */
export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";

  const rounded = Math.round(amount) || 0;
  const isNegative = rounded < 0;
  const formatted = Math.abs(rounded).toLocaleString("en-IN");

  return (isNegative ? "-" : "") + "₹" + formatted;
}

/**
 * Format a number as percentage
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  if (!Number.isFinite(value)) return "0%";
  return value.toFixed(decimals) + "%";
}

/**
 * Format a number in Indian numbering format (e.g. 1,00,000)
 */
export function formatNumber(value: number, decimals: number = 0): string {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Parse a user-typed numeric string by stripping commas, currency symbols, and common unit suffixes.
 * Returns null if the input is empty or not a valid finite number.
 */
export function parseNumericInput(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/[,₹%\s]/g, "")
    .replace(/(years|yrs|yr)$/i, "")
    .trim();

  if (cleaned === "" || cleaned === "-" || cleaned === "." || cleaned === "-.") {
    return null;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}
