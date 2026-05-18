-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED');

-- CreateEnum
CREATE TYPE "TicketPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- AlterTable: add nullable column first for backfill
ALTER TABLE "transactions" ADD COLUMN "upi_transaction_id" TEXT;

-- Backfill existing rows with unique 12-digit IDs
UPDATE "transactions"
SET "upi_transaction_id" = LPAD(
  (FLOOR(RANDOM() * 900000000000)::BIGINT + 100000000000)::TEXT,
  12,
  '0'
)
WHERE "upi_transaction_id" IS NULL;

-- Ensure uniqueness for any collisions (rare)
DO $$
DECLARE
  r RECORD;
  new_id TEXT;
BEGIN
  FOR r IN
    SELECT t1.id
    FROM "transactions" t1
    JOIN "transactions" t2 ON t1."upi_transaction_id" = t2."upi_transaction_id" AND t1.id <> t2.id
  LOOP
    new_id := LPAD((FLOOR(RANDOM() * 900000000000)::BIGINT + 100000000000)::TEXT, 12, '0');
    UPDATE "transactions" SET "upi_transaction_id" = new_id WHERE id = r.id;
  END LOOP;
END $$;

ALTER TABLE "transactions" ALTER COLUMN "upi_transaction_id" SET NOT NULL;

CREATE UNIQUE INDEX "transactions_upi_transaction_id_key" ON "transactions"("upi_transaction_id");

-- CreateTable
CREATE TABLE "support_tickets" (
    "id" SERIAL NOT NULL,
    "ticket_ref" TEXT NOT NULL,
    "transaction_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT,
    "status" "TicketStatus" NOT NULL DEFAULT 'OPEN',
    "priority" "TicketPriority" NOT NULL DEFAULT 'MEDIUM',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "support_tickets_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "support_tickets_ticket_ref_key" ON "support_tickets"("ticket_ref");

ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
