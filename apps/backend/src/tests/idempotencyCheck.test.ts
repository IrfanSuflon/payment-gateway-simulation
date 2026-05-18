import {
  generateIdempotencyKey,
  resolveIdempotentResult,
} from '../algorithms/idempotencyCheck';

describe('idempotencyCheck', () => {
  test('generates correct CARD idempotency key', () => {
    const data: any = {
      amount: 500,
      currency: 'INR',
      txnType: 'CARD',
      cardNumber: '4111111111111234'
    };
    const key = generateIdempotencyKey(data, 1);
    expect(key).toBe('payment_1_500_INR_CARD_1234');
  });

  test('generates correct UPI idempotency key', () => {
    const data: any = {
      amount: 700,
      currency: 'INR',
      txnType: 'UPI',
      upiId: 'test@upi'
    };
    const key = generateIdempotencyKey(data, 2);
    expect(key).toBe('payment_2_700_INR_UPI_test@upi');
  });

  test('resolveIdempotentResult detects duplicate', () => {
    const existing = { id: 1 };
    expect(resolveIdempotentResult(existing)).toEqual({
      duplicate: true,
      transaction: existing,
    });
    expect(resolveIdempotentResult(null)).toEqual({
      duplicate: false,
      transaction: null,
    });
  });
});
