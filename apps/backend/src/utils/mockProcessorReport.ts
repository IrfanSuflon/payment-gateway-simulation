import prisma from "../config/prisma";

interface ReconcileRecord {
  id: string;
  amount: number;
}

/**
 * Simulates a processor settlement report for reconciliation.
 * Uses SUCCESS transactions from DB; injects synthetic mismatches for demo.
 */
export async function mockProcessorReport(): Promise<ReconcileRecord[]> {
  const successTxns = await prisma.transaction.findMany({
    where: { status: "SUCCESS" },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const records: ReconcileRecord[] = successTxns.map((txn) => ({
    id: txn.sisid,
    amount: txn.amount,
  }));

  // Inject demo discrepancies when we have enough records
  if (records.length >= 2) {
    records[1] = { ...records[1], amount: records[1].amount + 50 };
  }

  records.push({ id: `orphan_${Date.now()}`, amount: 999 });

  return records;
}
