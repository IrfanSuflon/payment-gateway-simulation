import { Request, Response } from "express";
import prisma from "../config/prisma";
import { checkRedisHealth, REDIS_TIMEOUT_MS } from "../config/redis";
import { paymentQueue, PAYMENT_QUEUE_NAME } from "../queues/payment.queue";
import {
  reconciliationQueue,
  RECONCILIATION_QUEUE_NAME,
} from "../queues/reconciliation.queue";

const EMPTY_COUNTS = {
  waiting: 0,
  active: 0,
  completed: 0,
  failed: 0,
  delayed: 0,
};

async function getQueueCountsSafe(
  queue: typeof paymentQueue,
): Promise<typeof EMPTY_COUNTS> {
  try {
    return await Promise.race([
      queue.getJobCounts(
        "waiting",
        "active",
        "completed",
        "failed",
        "delayed",
      ),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("Queue metrics timed out")),
          REDIS_TIMEOUT_MS,
        ),
      ),
    ]);
  } catch {
    return EMPTY_COUNTS;
  }
}

export const getSystemStatus = async (req: Request, res: Response) => {
  try {
    let database: "ok" | "error" = "error";
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = "ok";
    } catch {
      database = "error";
    }

    const redis = await checkRedisHealth();

    let paymentCounts = EMPTY_COUNTS;
    let reconciliationCounts = EMPTY_COUNTS;

    if (redis === "ok") {
      [paymentCounts, reconciliationCounts] = await Promise.all([
        getQueueCountsSafe(paymentQueue),
        getQueueCountsSafe(reconciliationQueue),
      ]);
    }

    res.json({
      success: true,
      database,
      redis,
      queues: {
        [PAYMENT_QUEUE_NAME]: paymentCounts,
        [RECONCILIATION_QUEUE_NAME]: reconciliationCounts,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("System status error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch system status" });
  }
};
