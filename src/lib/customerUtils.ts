/**
 * Utilities for extracting structured customer information (name, phone, location)
 * from the combined freeform customer_details block.
 */

export function extractCustomerName(customerDetails: string): string {
  if (!customerDetails) return "Customer";
  const lines = customerDetails
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Check for explicit label like "Name: Priya" or "Customer: Priya"
  const nameLine = lines.find((l) =>
    /^(?:customer\s*name|name|customer)\s*[:\-]/i.test(l)
  );
  if (nameLine) {
    return nameLine
      .replace(/^(?:customer\s*name|name|customer)\s*[:\-]\s*/i, "")
      .trim();
  }

  // If first line doesn't look like phone number or raw address, it is the customer name
  if (lines.length > 0) {
    const first = lines[0].replace(/^(?:customer|name)\s*[:\-]\s*/i, "").trim();
    if (!/^\d{10}$/.test(first) && !/^\d{6}$/.test(first)) {
      return first;
    }
  }

  return "Customer";
}

export function extractCustomerPhone(customerDetails: string): string {
  if (!customerDetails) return "";
  const matches = customerDetails.match(/(?:\+91|91|0)?[\s-]?[6-9]\d{9}/g);
  if (!matches?.length) return "";
  const digits = matches[0].replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function extractCustomerCity(customerDetails: string): string {
  if (!customerDetails) return "";
  const match = customerDetails.match(/\b\d{6}\b/g);
  const pincode = match?.length ? match[match.length - 1] : "";
  const lines = customerDetails
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (pincode && line.includes(pincode)) {
      return line.replace(pincode, "").replace(/[-–—,]+/g, " ").trim();
    }
  }

  // Fallback: take line before last
  if (lines.length >= 3) {
    return lines[lines.length - 2].replace(/[-–—,]+/g, " ").trim();
  }

  return "";
}
