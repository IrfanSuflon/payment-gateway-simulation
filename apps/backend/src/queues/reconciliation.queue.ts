import { Queue } from "bullmq";
import { redisConnection } from "../config/redis";

export const RECONCILIATION_QUEUE_NAME = "reconciliation";

export interface ReconciliationJobData {
  userId?: number;
}

export const reconciliationQueue = new Queue<ReconciliationJobData>(
  RECONCILIATION_QUEUE_NAME,
  {
    connection: redisConnection,
    defaultJobOptions: {
      removeOnComplete: 50,
      removeOnFail: 20,
    },
  },
);

export async function enqueueReconciliationJob(
  data: ReconciliationJobData = {},
): Promise<string> {
  const job = await reconciliationQueue.add("run-reconciliation", data);
  return job.id!;
}
