export interface MockProcessorContext {
  upiId?: string | null;
  cardNumberLast4?: string | null;
}

const MOCK_DELAY_MS = Number(process.env.MOCK_PROCESSOR_DELAY_MS) || 300;

/** 0 = always succeed (default simulation). Set e.g. 0.2 to demo random failures. */
function getMockFailRate(): number {
  const raw = process.env.MOCK_PROCESSOR_FAIL_RATE;
  if (raw === undefined || raw === "") return 0;
  const rate = Number(raw);
  if (!Number.isFinite(rate)) return 0;
  return Math.min(1, Math.max(0, rate));
}

/** Deterministic failure for assignment demos (retry + ticket raise). */
export function shouldForceMockFailure(ctx?: MockProcessorContext): boolean {
  if (!ctx) return false;
  if (ctx.cardNumberLast4 === "0000") return true;
  const upi = (ctx.upiId ?? "").toLowerCase();
  if (upi.startsWith("fail@") || upi.includes("fail@")) return true;
  return false;
}

export async function mockPaymentProcessor(
  ctx?: MockProcessorContext,
): Promise<{ status: string; transactionId: string }> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldForceMockFailure(ctx)) {
        reject(new Error("Processor Timeout / Connection Failure"));
        return;
      }

      const failRate = getMockFailRate();
      const success = failRate === 0 || Math.random() > failRate;

      if (success) {
        resolve({ status: "SUCCESS", transactionId: `ext_${Date.now()}` });
      } else {
        reject(new Error("Processor Timeout / Connection Failure"));
      }
    }, MOCK_DELAY_MS);
  });
}
