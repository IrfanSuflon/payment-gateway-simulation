import IORedis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

const REDIS_TIMEOUT_MS = Number(process.env.REDIS_TIMEOUT_MS) || 2000;
const WORKER_REDIS_TIMEOUT_MS =
  Number(process.env.WORKER_REDIS_TIMEOUT_MS) || 10000;

export const redisConnection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null,
  connectTimeout: REDIS_TIMEOUT_MS,
  commandTimeout: REDIS_TIMEOUT_MS,
  enableOfflineQueue: false,
  retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 1000)),
});

/** BullMQ workers use blocking commands — need a longer command timeout. */
export function createWorkerRedisConnection(): IORedis {
  return new IORedis(REDIS_URL, {
    maxRetriesPerRequest: null,
    connectTimeout: WORKER_REDIS_TIMEOUT_MS,
    commandTimeout: WORKER_REDIS_TIMEOUT_MS,
    enableOfflineQueue: false,
    retryStrategy: (times) => (times > 5 ? null : Math.min(times * 300, 2000)),
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Redis operation timed out")), ms),
    ),
  ]);
}

export async function checkRedisHealth(): Promise<"ok" | "error"> {
  try {
    const pong = await withTimeout(redisConnection.ping(), REDIS_TIMEOUT_MS);
    return pong === "PONG" ? "ok" : "error";
  } catch {
    return "error";
  }
}

export { REDIS_TIMEOUT_MS, WORKER_REDIS_TIMEOUT_MS };
