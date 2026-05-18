-- AlterEnum
ALTER TYPE "PaymentStatus" ADD VALUE 'PROCESSING';

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "jobId" TEXT,
ADD COLUMN     "lastError" TEXT,
ADD COLUMN     "processorRef" TEXT;
