import paymentService from "../services/payment.service";
import { retryWithBackoff } from "../algorithms/retryWithBackoff";
import { mockPaymentProcessor } from "../utils/mockProcessor";
import prisma from "../config/prisma";

jest.mock("../queues/payment.queue", () => ({
  enqueuePaymentJob: jest.fn().mockResolvedValue("job-1"),
  paymentQueue: {},
}));

jest.mock("../config/prisma", () => ({
  __esModule: true,
  default: {
    transaction: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock("../algorithms/retryWithBackoff");
jest.mock("../utils/mockProcessor");

const mockedPrisma = prisma as jest.Mocked<typeof prisma>;
const mockedRetry = retryWithBackoff as jest.MockedFunction<typeof retryWithBackoff>;
const mockedProcessor = mockPaymentProcessor as jest.MockedFunction<
  typeof mockPaymentProcessor
>;

describe("executePaymentJob", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns early for terminal SUCCESS status", async () => {
    const terminal = {
      id: 1,
      status: "SUCCESS",
      sisid: "1234567890123456",
    };
    (mockedPrisma.transaction.findUnique as jest.Mock).mockResolvedValue(terminal);

    const result = await paymentService.executePaymentJob(1);
    expect(result).toEqual(terminal);
    expect(mockedPrisma.transaction.update).not.toHaveBeenCalled();
  });

  it("transitions PROCESSING → SUCCESS on processor success", async () => {
    (mockedPrisma.transaction.findUnique as jest.Mock).mockResolvedValue({
      id: 1,
      status: "PENDING",
    });

    const successTxn = { id: 1, status: "SUCCESS", processorRef: "ext_1" };
    (mockedPrisma.transaction.update as jest.Mock).mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => {
        if (data.status === "SUCCESS") return successTxn;
        if (data.status === "PROCESSING") return { id: 1, status: "PROCESSING" };
        return { id: 1, ...data };
      },
    );

    mockedRetry.mockImplementation(async (fn) => fn(1));
    mockedProcessor.mockResolvedValue({
      status: "SUCCESS",
      transactionId: "ext_1",
    });

    const result = await paymentService.executePaymentJob(1);

    expect(mockedPrisma.transaction.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: "PROCESSING" },
    });
    expect(result).toEqual(successTxn);
  });

  it("transitions PROCESSING → FAILED after retries exhausted", async () => {
    (mockedPrisma.transaction.findUnique as jest.Mock).mockResolvedValue({
      id: 2,
      status: "PENDING",
    });

    const failedTxn = { id: 2, status: "FAILED", lastError: "Processor Timeout" };
    (mockedPrisma.transaction.update as jest.Mock).mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => {
        if (data.status === "FAILED") return failedTxn;
        if (data.status === "PROCESSING") return { id: 2, status: "PROCESSING" };
        return { id: 2, ...data };
      },
    );

    mockedRetry.mockRejectedValue(new Error("Processor Timeout"));

    const result = await paymentService.executePaymentJob(2);

    expect(result).toEqual(failedTxn);
  });
});
