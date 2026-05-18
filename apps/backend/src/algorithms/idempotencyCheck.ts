interface PaymentData {
  amount: number;
  currency: string;
  txnType: 'CARD' | 'UPI';
  cardNumber?: string;
  upiId?: string;
}

/**
 * Generates an idempotency key for a payment request.
 * Now includes userId to prevent cross-user collisions.
 */
export function generateIdempotencyKey(data: PaymentData, userId: number): string {
  const { amount, currency, txnType, cardNumber, upiId } = data;
  
  if (txnType === 'CARD' && cardNumber) {
    const digits = cardNumber.replace(/\s/g, '');
    const last4 = digits.slice(-4);
    return `payment_${userId}_${amount}_${currency}_CARD_${last4}`;
  } else if (txnType === 'UPI' && upiId) {
    return `payment_${userId}_${amount}_${currency}_UPI_${upiId}`;
  }
  
  return `payment_${userId}_${amount}_${currency}_${Date.now()}`;
}

/**
 * Resolves idempotent duplicate requests — returns existing transaction without re-processing.
 */
export function resolveIdempotentResult<T extends { id: number }>(
  existingTxn: T | null,
): { duplicate: boolean; transaction: T | null } {
  if (existingTxn) {
    return { duplicate: true, transaction: existingTxn };
  }
  return { duplicate: false, transaction: null };
}
