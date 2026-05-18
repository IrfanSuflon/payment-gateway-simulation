export interface NormalizedPayment {
  amount: number;
  currency: string;
  txnType: "CARD" | "UPI";
  cardNumber?: string;
  upiId?: string;
}

export function normalizePaymentBody(body: Record<string, unknown>): NormalizedPayment {
  const amount = Number(body.amount);
  const currency = String(body.currency ?? "").trim();
  const txnType = body.txnType as "CARD" | "UPI";

  const cardRaw = body.cardNumber ? String(body.cardNumber) : "";
  const cardNumber = cardRaw.replace(/\s/g, "") || undefined;

  const upiRaw = body.upiId ? String(body.upiId).trim() : "";
  const upiId = upiRaw || undefined;

  return { amount, currency, txnType, cardNumber, upiId };
}
