import { Request, Response } from "express";
import ticketService from "../services/ticket.service";

export const createTicket = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "User context missing" });
    }

    const { transactionSisid, subject, description } = req.body;

    if (!transactionSisid || !subject?.trim()) {
      return res.status(400).json({
        success: false,
        message: "transactionSisid and subject are required",
      });
    }

    const ticket = await ticketService.createTicket({
      transactionSisid,
      subject: subject.trim(),
      description: description?.trim(),
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "Support ticket raised successfully",
      ticket,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    if (message === "TRANSACTION_NOT_FOUND") {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }
    if (message === "TICKET_ONLY_FOR_FAILED") {
      return res.status(400).json({
        success: false,
        message: "Tickets can only be raised for failed payments",
      });
    }

    console.error("Create ticket error:", error);
    res.status(500).json({ success: false, message: "Failed to create ticket" });
  }
};

export const getTickets = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "User context missing" });
    }

    const tickets = await ticketService.getTicketsByUser(userId);
    res.json({ success: true, count: tickets.length, tickets });
  } catch (error) {
    console.error("Get tickets error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch tickets" });
  }
};

export const getTicketByRef = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { ticketRef } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: "User context missing" });
    }

    const ticket = await ticketService.getTicketByRef(ticketRef, userId);

    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found" });
    }

    res.json({ success: true, ticket });
  } catch (error) {
    console.error("Get ticket error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch ticket" });
  }
};
