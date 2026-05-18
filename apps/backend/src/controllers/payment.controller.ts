import { Request, Response } from "express";
import paymentService from "../services/payment.service";
import { reconcilePayments } from "../algorithms/reconciliation";
import { enqueueReconciliationJob } from "../queues/reconciliation.queue";
import { reconciliationQueue } from "../queues/reconciliation.queue";
import { QueueUnavailableError } from "../queues/payment.queue";
import { normalizePaymentBody } from "../utils/normalizePayment";

export const processPayment = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "User context missing" });
    }

    const payment = normalizePaymentBody(req.body);
    const { amount, currency, txnType, cardNumber, upiId } = payment;

    if (!Number.isFinite(amount) || amount <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Valid amount is required" });
    }
    if (!currency || !["INR", "USD"].includes(currency)) {
      return res
        .status(400)
        .json({ success: false, message: "Currency must be INR or USD" });
    }
    if (!txnType || !["CARD", "UPI"].includes(txnType)) {
      return res.status(400).json({
        success: false,
        message: "Transaction type must be CARD or UPI",
      });
    }
    if (txnType === "CARD" && (!cardNumber || cardNumber.length < 12)) {
      return res.status(400).json({
        success: false,
        message: "Valid card number is required (at least 12 digits)",
      });
    }
    if (txnType === "UPI" && (!upiId || !upiId.includes("@"))) {
      return res.status(400).json({
        success: false,
        message: "Valid UPI ID is required",
      });
    }

    const waitForResult =
      req.query.wait === "1" ||
      req.query.wait === "true" ||
      req.body?.wait === true;

    let result = await paymentService.initiatePayment(payment, userId);
    let transaction = result.transaction;

    if (waitForResult && !result.duplicate) {
      const isTerminal =
        transaction.status === "SUCCESS" || transaction.status === "FAILED";
      if (!isTerminal) {
        const finalTxn = await paymentService.waitForTerminal(
          transaction.sisid,
          userId,
        );
        if (finalTxn) transaction = finalTxn;
      }
    }

    if (result.duplicate) {
      const paymentSucceeded = transaction.status === "SUCCESS";
      return res.status(200).json({
        success: true,
        paymentSucceeded,
        duplicate: true,
        message:
          "Duplicate request detected. Returning existing transaction.",
        transaction,
      });
    }

    const isTerminal =
      transaction.status === "SUCCESS" || transaction.status === "FAILED";
    const paymentSucceeded = transaction.status === "SUCCESS";

    return res.status(isTerminal ? 200 : 202).json({
      success: true,
      paymentSucceeded,
      duplicate: false,
      message: !isTerminal
        ? "Payment accepted and queued for processing"
        : paymentSucceeded
          ? "Payment completed successfully"
          : "Payment could not be completed after retries",
      transaction,
    });
  } catch (error) {
    console.error("Payment Controller Error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";

    if (error instanceof QueueUnavailableError) {
      return res.status(503).json({ success: false, message: error.message });
    }

    res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "production"
          ? "Internal server error"
          : message,
    });
  }
};

export const getTransactions = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User context missing" });

    const transactions = await paymentService.getTransactionsByUser(userId);
    res.json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error fetching transactions" });
  }
};

export const getTransactionBySisId = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { sisid } = req.params;
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User context missing" });

    const transaction = await paymentService.getTransactionBySisId(
      sisid,
      userId,
    );

    if (!transaction) {
      return res
        .status(404)
        .json({ success: false, message: "Transaction not found" });
    }

    res.json({
      success: true,
      transaction,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error fetching transaction" });
  }
};

export const handleReconciliation = (req: Request, res: Response) => {
  try {
    const { dbRecords, processorRecords } = req.body;
    const result = reconcilePayments(dbRecords, processorRecords);
    res.json({
      success: true,
      result,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error during reconciliation" });
  }
};

export const runLiveReconciliation = async (req: Request, res: Response) => {
  try {
    const jobId = await enqueueReconciliationJob({
      userId: req.user?.id,
    });

    res.status(202).json({
      success: true,
      message: "Reconciliation job queued",
      jobId,
    });
  } catch (error) {
    console.error("Reconciliation enqueue error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to queue reconciliation" });
  }
};

export const getReconciliationResult = async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const job = await reconciliationQueue.getJob(jobId);

    if (!job) {
      return res
        .status(404)
        .json({ success: false, message: "Reconciliation job not found" });
    }

    const state = await job.getState();

    if (state === "completed") {
      return res.json({
        success: true,
        state,
        result: job.returnvalue,
      });
    }

    if (state === "failed") {
      return res.json({
        success: false,
        state,
        message: job.failedReason || "Reconciliation failed",
      });
    }

    res.json({
      success: true,
      state,
      message: "Reconciliation in progress",
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error fetching reconciliation result" });
  }
};
