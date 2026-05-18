import { reconcilePayments } from '../algorithms/reconciliation';

describe('reconciliation', () => {
  test('detects differences', () => {
    const dbRecords = [
      { id: 'txn_1', amount: 500 },
      { id: 'txn_2', amount: 700 }
    ];
    const processorRecords = [
      { id: 'txn_1', amount: 500 },
      { id: 'txn_2', amount: 750 },
      { id: 'txn_3', amount: 1000 }
    ];

    const result = reconcilePayments(dbRecords, processorRecords);

    expect(result.missingInDb).toHaveLength(1);
    expect(result.amountMismatch).toHaveLength(1);
  });
});
