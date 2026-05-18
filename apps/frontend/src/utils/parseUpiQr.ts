export interface ParsedUpiQr {
  upiId: string;
  amount: number;
  currency: string;
  payeeName?: string;
}

export function parseUpiQrPayload(raw: string): ParsedUpiQr | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.startsWith("{")) {
      const json = JSON.parse(trimmed);
      if (json.upiId && json.amount) {
        return {
          upiId: String(json.upiId),
          amount: Number(json.amount),
          currency: json.currency || "INR",
          payeeName: json.payeeName,
        };
      }
    }
  } catch {
    // not JSON
  }

  if (trimmed.startsWith("upi://") || trimmed.includes("pa=")) {
    const queryStart = trimmed.indexOf("?");
    const query = queryStart >= 0 ? trimmed.slice(queryStart + 1) : trimmed;
    const params = new URLSearchParams(query);

    const upiId = params.get("pa") || params.get("pn");
    const amountStr = params.get("am");
    const currency = params.get("cu") || "INR";

    if (upiId && amountStr) {
      const amount = parseFloat(amountStr);
      if (!Number.isNaN(amount) && amount > 0) {
        return {
          upiId,
          amount: Math.round(amount),
          currency,
          payeeName: params.get("pn") || undefined,
        };
      }
    }
  }

  const upiMatch = trimmed.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9]+)/);
  const amountMatch = trimmed.match(/(?:am(?:ount)?[=:\s])(\d+(?:\.\d+)?)/i);

  if (upiMatch && amountMatch) {
    return {
      upiId: upiMatch[1],
      amount: Math.round(parseFloat(amountMatch[1])),
      currency: "INR",
    };
  }

  return null;
}

export const DEMO_UPI_QR =
  "upi://pay?pa=merchant@upi&pn=Demo%20Merchant&am=500.00&cu=INR";
