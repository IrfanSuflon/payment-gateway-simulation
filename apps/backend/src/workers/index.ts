import "dotenv/config";
import { createPaymentWorker } from "./payment.worker";
import { createReconciliationWorker } from "./reconciliation.worker";

console.log("Starting BullMQ workers...");

const paymentWorker = createPaymentWorker();
const reconciliationWorker = createReconciliationWorker();

const shutdown = async () => {
  console.log("Shutting down workers...");
  await paymentWorker.close();
  await reconciliationWorker.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log("Workers ready: payment-processing, reconciliation");
