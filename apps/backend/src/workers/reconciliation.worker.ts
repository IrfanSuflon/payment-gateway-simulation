import { Worker } from "bullmq";
import { redisConnection } from "../config/redis";
import { reconcilePayments } from "../algorithms/reconciliation";
import {
  RECONCILIATION_QUEUE_NAME,
  ReconciliationJobData,
} from "../queues/reconciliation.queue";
import paymentService from "../services/payment.service";
import { mockProcessorReport } from "../utils/mockProcessorReport";

export interface ReconciliationJobResult {
  missingInProcessor: { id: string; amount: number }[];
  missingInDb: { id: string; amount: number }[];
  amountMismatch: {
    id: string;
    dbAmount: number;
    processorAmount: number;
  }[];
}

export function createReconciliationWorker() {
  const worker = new Worker<ReconciliationJobData, ReconciliationJobResult>(
    RECONCILIATION_QUEUE_NAME,
    async () => {
      const dbRecords =
        await paymentService.getSuccessTransactionsForReconciliation();
      const processorRecords = await mockProcessorReport();
      return reconcilePayments(dbRecords, processorRecords);
    },
    { connection: redisConnection, concurrency: 2 },
  );

  worker.on("completed", (job) => {
    console.log(`[reconciliation-worker] Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(
      `[reconciliation-worker] Job ${job?.id} failed:`,
      err.message,
    );
  });

  return worker;
}
