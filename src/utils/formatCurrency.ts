/**
 * Format a number as Indian currency (₹1,23,456)
 */
export function formatCurrency(amount: number): string {
  if (isNaN(amount)) return "₹0";
  
  const rounded = Math.round(amount);
  const str = rounded.toString();
  
  // Handle negative numbers
  const isNegative = str.startsWith("-");
  const numStr = isNegative ? str.slice(1) : str;
  
  // Indian numbering system: last 3 digits, then groups of 2
  let result = "";
  let length = numStr.length;
  
  // Last 3 digits
  if (length > 3) {
    result = numStr.slice(-3);
    length -= 3;
  } else {
    result = numStr;
  }
  
  // Remaining digits in groups of 2
  while (length > 0) {
    const group = numStr.slice(Math.max(0, length - 2), length);
    result = group + (result ? "," : "") + result;
    length -= 2;
  }
  
  return (isNegative ? "-" : "") + "₹" + result;
}

/**
 * Format a number as percentage
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  if (isNaN(value)) return "0%";
  return value.toFixed(decimals) + "%";
}

/**
 * Format a number with commas (standard international format)
 */
export function formatNumber(value: number, decimals: number = 0): string {
  if (isNaN(value)) return "0";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
