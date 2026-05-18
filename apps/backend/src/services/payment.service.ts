import prisma from "../config/prisma";
import { checkRedisHealth } from "../config/redis";
import { retryWithBackoff } from "../algorithms/retryWithBackoff";
import {
  generateIdempotencyKey,
  resolveIdempotentResult,
} from "../algorithms/idempotencyCheck";
import { mockPaymentProcessor } from "../utils/mockProcessor";
import { generateUniqueSisId } from "../utils/generateSisId";
import { generateUniqueUpiTransactionId } from "../utils/generateUpiTransactionId";
import {
  enqueuePaymentJob,
  QueueUnavailableError,
} from "../queues/payment.queue";
import { NormalizedPayment } from "../utils/normalizePayment";
import { Transaction, PaymentStatus } from "@prisma/client";

const STUCK_STATUSES: PaymentStatus[] = ["PENDING", "PROCESSING"];
const STUCK_THRESHOLD_MS = Number(process.env.PAYMENT_STUCK_THRESHOLD_MS) || 12000;
const WAIT_POLL_MS = 300;
const DEFAULT_WAIT_TIMEOUT_MS = 15000;

type ProcessingMode = "inline" | "queue" | "auto";

function getProcessingMode(): ProcessingMode {
  const mode = (process.env.PAYMENT_PROCESSING_MODE || "auto").toLowerCase();
  if (mode === "inline" || mode === "queue") return mode;
  return "auto";
}

function isTerminal(status: PaymentStatus): boolean {
  return status === "SUCCESS" || status === "FAILED";
}

function isStuckWithoutJob(txn: Transaction): boolean {
  return STUCK_STATUSES.includes(txn.status) && !txn.jobId;
}

function isStuck(txn: Transaction): boolean {
  if (!STUCK_STATUSES.includes(txn.status)) return false;
  const age = Date.now() - new Date(txn.updatedAt).getTime();
  return age >= STUCK_THRESHOLD_MS;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class PaymentService {
  private async shouldUseQueue(): Promise<boolean> {
    const mode = getProcessingMode();
    if (mode === "inline") return false;
    if (mode === "queue") return true;
    const health = await checkRedisHealth();
    return health === "ok";
  }

  private async enqueueAndLinkJob(
    transaction: Transaction,
  ): Promise<Transaction> {
    const jobId = await enqueuePaymentJob({
      transactionId: transaction.id,
      sisid: transaction.sisid,
    });

    return prisma.transaction.update({
      where: { id: transaction.id },
      data: { jobId },
    });
  }

  /** Queue when Redis is healthy (queue/auto); otherwise process inline. */
  private async enqueueOrProcessInline(
    transaction: Transaction,
  ): Promise<Transaction> {
    const useQueue = await this.shouldUseQueue();

    if (!useQueue) {
      console.warn(
        "[payment] Processing inline (PAYMENT_PROCESSING_MODE or Redis unavailable)",
      );
      return this.executePaymentJob(transaction.id);
    }

    try {
      return await this.enqueueAndLinkJob(transaction);
    } catch (error) {
      if (error instanceof QueueUnavailableError) {
        console.warn(
          "[payment] Redis unavailable — processing payment inline",
        );
        return this.executePaymentJob(transaction.id);
      }
      throw error;
    }
  }

  async recoverStuckTransaction(transactionId: number): Promise<Transaction> {
    const txn = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });
    if (!txn) {
      throw new Error(`Transaction ${transactionId} not found`);
    }
    if (isTerminal(txn.status)) return txn;
    if (!isStuck(txn)) return txn;

    console.warn(
      `[payment] Recovering stuck txn ${txn.sisid} (status=${txn.status})`,
    );
    return this.executePaymentJob(transactionId);
  }

  async waitForTerminal(
    sisid: string,
    userId: number,
    timeoutMs: number = DEFAULT_WAIT_TIMEOUT_MS,
  ): Promise<Transaction | null> {
    const deadline = Date.now() + timeoutMs;
    let recovered = false;

    while (Date.now() < deadline) {
      const txn = await prisma.transaction.findFirst({
        where: { sisid, userId },
      });
      if (!txn) return null;
      if (isTerminal(txn.status)) return txn;

      if (!recovered && isStuck(txn)) {
        recovered = true;
        const updated = await this.recoverStuckTransaction(txn.id);
        if (isTerminal(updated.status)) return updated;
      }

      await sleep(WAIT_POLL_MS);
    }

    const txn = await prisma.transaction.findFirst({
      where: { sisid, userId },
    });
    if (!txn) return null;
    if (!recovered && isStuck(txn)) {
      return this.recoverStuckTransaction(txn.id);
    }
    return txn;
  }

  /**
   * Phase A: Fast API path — create PENDING txn and enqueue worker job.
   */
  async initiatePayment(
    paymentData: NormalizedPayment,
    userId: number,
  ): Promise<{ duplicate: boolean; transaction: Transaction }> {
    const { amount, currency, txnType, cardNumber, upiId } = paymentData;
    const idempotencyKey = generateIdempotencyKey(paymentData, userId);

    const existingTxn = await prisma.transaction.findUnique({
      where: { idempotencyKey },
    });

    const idempotent = resolveIdempotentResult(existingTxn);
    if (idempotent.duplicate && idempotent.transaction) {
      if (isStuckWithoutJob(idempotent.transaction)) {
        const requeued = await this.enqueueOrProcessInline(
          idempotent.transaction,
        );
        return { duplicate: false, transaction: requeued };
      }
      if (isStuck(idempotent.transaction)) {
        const recovered = await this.recoverStuckTransaction(
          idempotent.transaction.id,
        );
        return { duplicate: false, transaction: recovered };
      }
      return {
        duplicate: true,
        transaction: idempotent.transaction,
      };
    }

    const cardNumberLast4 =
      txnType === "CARD" && cardNumber ? cardNumber.slice(-4) : null;
    const sisid = await generateUniqueSisId("transaction");
    const upiTransactionId = await generateUniqueUpiTransactionId();

    const transaction = await prisma.transaction.create({
      data: {
        sisid,
        upiTransactionId,
        userId,
        amount,
        currency,
        txnType,
        cardNumberLast4,
        upiId: upiId ?? null,
        idempotencyKey,
        status: "PENDING",
        attempts: 0,
      },
    });

    try {
      const updated = await this.enqueueOrProcessInline(transaction);
      return { duplicate: false, transaction: updated };
    } catch (error) {
      await prisma.transaction.delete({ where: { id: transaction.id } });
      throw error;
    }
  }

  /**
   * Phase B: Worker path — PROCESSING → retry → SUCCESS | FAILED
   */
  async executePaymentJob(transactionId: number): Promise<Transaction> {
    const txn = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!txn) {
      throw new Error(`Transaction ${transactionId} not found`);
    }

    if (isTerminal(txn.status)) {
      return txn;
    }

    await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: "PROCESSING" },
    });

    try {
      const processorResult = await retryWithBackoff(
        async (attempt) => {
          await prisma.transaction.update({
            where: { id: transactionId },
            data: { attempts: attempt },
          });
          try {
            return await mockPaymentProcessor({
              upiId: txn.upiId,
              cardNumberLast4: txn.cardNumberLast4,
            });
          } catch (err) {
            const message =
              err instanceof Error ? err.message : "Processor error";
            await prisma.transaction.update({
              where: { id: transactionId },
              data: { lastError: message },
            });
            throw err;
          }
        },
        2,
        300,
      );

      return await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: "SUCCESS",
          processorRef: processorResult.transactionId,
          lastError: null,
        },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Payment processing failed";

      return await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: "FAILED",
          lastError: message,
        },
      });
    }
  }

  async getTransactionsByUser(userId: number): Promise<Transaction[]> {
    return await prisma.transaction.findMany({
      where: { userId },
      take: 10,
      orderBy: { createdAt: "desc" },
    });
  }

  async getTransactionBySisId(
    sisid: string,
    userId: number,
  ): Promise<Transaction | null> {
    let txn = await prisma.transaction.findFirst({
      where: { sisid, userId },
    });
    if (!txn) return null;

    if (isStuck(txn)) {
      txn = await this.recoverStuckTransaction(txn.id);
    }
    return txn;
  }

  async getSuccessTransactionsForReconciliation(): Promise<
    { id: string; amount: number }[]
  > {
    const txns = await prisma.transaction.findMany({
      where: { status: "SUCCESS" },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return txns.map((t) => ({ id: t.sisid, amount: t.amount }));
  }
}

export default new PaymentService();
