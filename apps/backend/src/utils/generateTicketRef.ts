import prisma from "../config/prisma";

function generateTicketDigits(): string {
  let digits = "";
  for (let i = 0; i < 10; i++) {
    digits += Math.floor(Math.random() * 10);
  }
  return digits;
}

export async function generateUniqueTicketRef(): Promise<string> {
  let ticketRef = "";
  let isUnique = false;

  while (!isUnique) {
    ticketRef = `TKT${generateTicketDigits()}`;
    const existing = await prisma.supportTicket.findUnique({
      where: { ticketRef },
    });
    if (!existing) {
      isUnique = true;
    }
  }

  return ticketRef;
}
