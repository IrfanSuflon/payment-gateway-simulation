import prisma from "../config/prisma";
import { generateUniqueTicketRef } from "../utils/generateTicketRef";

interface CreateTicketInput {
  transactionSisid: string;
  subject: string;
  description?: string;
  userId: number;
}

class TicketService {
  async createTicket(input: CreateTicketInput) {
    const { transactionSisid, subject, description, userId } = input;

    const transaction = await prisma.transaction.findFirst({
      where: { sisid: transactionSisid, userId },
    });

    if (!transaction) {
      throw new Error("TRANSACTION_NOT_FOUND");
    }

    if (transaction.status !== "FAILED") {
      throw new Error("TICKET_ONLY_FOR_FAILED");
    }

    const existing = await prisma.supportTicket.findFirst({
      where: { transactionId: transaction.id, userId },
    });

    if (existing) {
      return existing;
    }

    const ticketRef = await generateUniqueTicketRef();

    return prisma.supportTicket.create({
      data: {
        ticketRef,
        transactionId: transaction.id,
        userId,
        subject,
        description: description ?? null,
      },
      include: {
        transaction: true,
      },
    });
  }

  async getTicketsByUser(userId: number) {
    return prisma.supportTicket.findMany({
      where: { userId },
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        transaction: {
          select: {
            sisid: true,
            upiTransactionId: true,
            amount: true,
            currency: true,
            status: true,
            txnType: true,
          },
        },
      },
    });
  }

  async getTicketByRef(ticketRef: string, userId: number) {
    return prisma.supportTicket.findFirst({
      where: { ticketRef, userId },
      include: { transaction: true },
    });
  }
}

export default new TicketService();
