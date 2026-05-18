import ticketService from "../services/ticket.service";
import prisma from "../config/prisma";

jest.mock("../config/prisma", () => ({
  __esModule: true,
  default: {
    transaction: {
      findFirst: jest.fn(),
    },
    supportTicket: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("../utils/generateTicketRef", () => ({
  generateUniqueTicketRef: jest.fn().mockResolvedValue("TKT1234567890"),
}));

const mockedPrisma = prisma as jest.Mocked<typeof prisma>;

describe("ticketService.createTicket", () => {
  beforeEach(() => jest.clearAllMocks());

  it("rejects tickets for SUCCESS transactions", async () => {
    (mockedPrisma.transaction.findFirst as jest.Mock).mockResolvedValue({
      id: 1,
      status: "SUCCESS",
      sisid: "1234567890123456",
    });

    await expect(
      ticketService.createTicket({
        transactionSisid: "1234567890123456",
        subject: "Test",
        userId: 1,
      }),
    ).rejects.toThrow("TICKET_ONLY_FOR_FAILED");
  });

  it("creates ticket for FAILED transaction", async () => {
    (mockedPrisma.transaction.findFirst as jest.Mock).mockResolvedValue({
      id: 2,
      status: "FAILED",
      sisid: "9876543210987654",
    });
    (mockedPrisma.supportTicket.findFirst as jest.Mock).mockResolvedValue(null);
    (mockedPrisma.supportTicket.create as jest.Mock).mockResolvedValue({
      id: 1,
      ticketRef: "TKT1234567890",
      subject: "Payment failed",
    });

    const ticket = await ticketService.createTicket({
      transactionSisid: "9876543210987654",
      subject: "Payment failed",
      userId: 1,
    });

    expect(ticket.ticketRef).toBe("TKT1234567890");
    expect(mockedPrisma.supportTicket.create).toHaveBeenCalled();
  });
});
