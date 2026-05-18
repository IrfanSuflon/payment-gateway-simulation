import { Router } from "express";
import * as paymentController from "../controllers/payment.controller";
import * as healthController from "../controllers/health.controller";
import * as systemController from "../controllers/system.controller";
import { authenticateUser } from "../middlewares/auth.middleware";

const router = Router();

router.get("/health", healthController.getHealth);

router.post(
  "/payments",
  authenticateUser,
  paymentController.processPayment,
);
router.get(
  "/transactions",
  authenticateUser,
  paymentController.getTransactions,
);
router.get(
  "/transactions/:sisid",
  authenticateUser,
  paymentController.getTransactionBySisId,
);

router.get(
  "/system/status",
  authenticateUser,
  systemController.getSystemStatus,
);

router.post("/reconciliation", paymentController.handleReconciliation);
router.post(
  "/reconciliation/run",
  authenticateUser,
  paymentController.runLiveReconciliation,
);
router.get(
  "/reconciliation/:jobId",
  authenticateUser,
  paymentController.getReconciliationResult,
);

export default router;
