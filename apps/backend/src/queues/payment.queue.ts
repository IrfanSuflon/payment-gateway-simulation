import { Queue } from "bullmq";
import { redisConnection } from "../config/redis";

export const PAYMENT_QUEUE_NAME = "payment-processing";

export interface PaymentJobData {
  transactionId: number;
  sisid: string;
}

export class QueueUnavailableError extends Error {
  constructor(message = "Payment queue unavailable. Start Redis: docker compose up -d redis") {
    super(message);
    this.name = "QueueUnavailableError";
  }
}

export const paymentQueue = new Queue<PaymentJobData>(PAYMENT_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 50,
    attempts: 1,
  },
});

/** BullMQ rejects job IDs that are numeric-only strings — prefix required. */
export function toPaymentJobId(sisid: string): string {
  return `pay-${sisid}`;
}

export async function enqueuePaymentJob(data: PaymentJobData): Promise<string> {
  const bullJobId = toPaymentJobId(data.sisid);

  try {
    const job = await paymentQueue.add("process-payment", data, {
      jobId: bullJobId,
    });
    return job.id!;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (
      message.includes("ECONNREFUSED") ||
      message.includes("ENOTFOUND") ||
      message.includes("timed out") ||
      message.includes("Stream isn't writeable") ||
      message.includes("enableOfflineQueue") ||
      message.includes("Custom Id cannot be integers")
    ) {
      throw new QueueUnavailableError();
    }
    throw error;
  }
}
