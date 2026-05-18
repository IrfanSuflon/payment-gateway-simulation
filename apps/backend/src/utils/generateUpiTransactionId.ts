import prisma from "../config/prisma";

function generate12DigitId(): string {
  let id = "";
  for (let i = 0; i < 12; i++) {
    id += Math.floor(Math.random() * 10);
  }
  return id;
}

/**
 * Generates a unique 12-digit numeric UPI transaction reference for every payment.
 */
export async function generateUniqueUpiTransactionId(): Promise<string> {
  let upiTransactionId = "";
  let isUnique = false;

  while (!isUnique) {
    upiTransactionId = generate12DigitId();
    const existing = await prisma.transaction.findUnique({
      where: { upiTransactionId },
    });
    if (!existing) {
      isUnique = true;
    }
  }

  return upiTransactionId;
}
