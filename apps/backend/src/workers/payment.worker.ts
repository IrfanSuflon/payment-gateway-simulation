import { Worker } from "bullmq";
import { createWorkerRedisConnection } from "../config/redis";
import {
  PAYMENT_QUEUE_NAME,
  PaymentJobData,
} from "../queues/payment.queue";
import paymentService from "../services/payment.service";

const workerRedis = createWorkerRedisConnection();

export function createPaymentWorker() {
  const worker = new Worker<PaymentJobData>(
    PAYMENT_QUEUE_NAME,
    async (job) => {
      const { transactionId } = job.data;
      console.log(
        `[payment-worker] Processing job ${job.id} for txn ${transactionId}`,
      );
      await paymentService.executePaymentJob(transactionId);
    },
    {
      connection: workerRedis,
      concurrency: 5,
    },
  );

  worker.on("completed", (job) => {
    console.log(`[payment-worker] Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[payment-worker] Job ${job?.id} failed:`, err.message);
  });

  return worker;
}
