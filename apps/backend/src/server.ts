import "dotenv/config";
import express from "express";
import cors from "cors";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import authRoutes from "./routes/auth.routes";
import paymentRoutes from "./routes/payment.routes";
import ticketRoutes from "./routes/ticket.routes";
import { paymentQueue } from "./queues/payment.queue";
import { reconciliationQueue } from "./queues/reconciliation.queue";
import { authenticateUser } from "./middlewares/auth.middleware";

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/api/admin/queues");

createBullBoard({
  queues: [
    new BullMQAdapter(paymentQueue),
    new BullMQAdapter(reconciliationQueue),
  ],
  serverAdapter,
});

app.use("/api/admin/queues", authenticateUser, serverAdapter.getRouter());

app.use("/api/auth", authRoutes);
app.use("/api", paymentRoutes);
app.use("/api/tickets", ticketRoutes);

app.get("/", (req, res) => {
  res.send("Payment Gateway Simulation API (v2) is running.");
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`Bull Board: http://localhost:${PORT}/api/admin/queues`);
});
