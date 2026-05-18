interface ReconcileRecord {
  id: string;
  amount: number;
}

interface ReconciliationResult {
  missingInProcessor: ReconcileRecord[];
  missingInDb: ReconcileRecord[];
  amountMismatch: {
    id: string;
    dbAmount: number;
    processorAmount: number;
  }[];
}

/**
 * Reconciles DB records with Processor records.
 */
export function reconcilePayments(
  dbRecords: ReconcileRecord[],
  processorRecords: ReconcileRecord[]
): ReconciliationResult {
  const dbMap = new Map(dbRecords.map(r => [r.id, r]));
  const procMap = new Map(processorRecords.map(r => [r.id, r]));

  const missingInProcessor: ReconcileRecord[] = [];
  const missingInDb: ReconcileRecord[] = [];
  const amountMismatch: ReconciliationResult['amountMismatch'] = [];

  for (const [id, dbRec] of dbMap) {
    if (!procMap.has(id)) {
      missingInProcessor.push(dbRec);
    } else {
      const procRec = procMap.get(id)!;
      if (procRec.amount !== dbRec.amount) {
        amountMismatch.push({
          id: id,
          dbAmount: dbRec.amount,
          processorAmount: procRec.amount
        });
      }
    }
  }

  for (const [id, procRec] of procMap) {
    if (!dbMap.has(id)) {
      missingInDb.push(procRec);
    }
  }

  return {
    missingInProcessor,
    missingInDb,
    amountMismatch
  };
}
