import { Router } from "express";
import * as ticketController from "../controllers/ticket.controller";
import { authenticateUser } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", authenticateUser, ticketController.createTicket);
router.get("/", authenticateUser, ticketController.getTickets);
router.get("/:ticketRef", authenticateUser, ticketController.getTicketByRef);

export default router;
