import apiClient from './apiClient';

export interface Transaction {
  id: number;
  sisid: string;
  upiTransactionId: string;
  amount: number;
  currency: string;
  txnType: 'CARD' | 'UPI';
  cardNumberLast4: string | null;
  upiId: string | null;
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';
  attempts: number;
  processorRef?: string | null;
  lastError?: string | null;
  jobId?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface SystemStatus {
  database: 'ok' | 'error';
  redis: 'ok' | 'error';
  queues: Record<string, {
    waiting: number;
    active: number;
    completed: number;
    failed: number;
    delayed: number;
  }>;
  timestamp: string;
}

export interface PaymentPayload {
  amount: number;
  currency: string;
  txnType: 'CARD' | 'UPI';
  cardNumber?: string;
  upiId?: string;
}

const TERMINAL_STATUSES = ['SUCCESS', 'FAILED'] as const;

function isTerminalStatus(status: string): boolean {
  return TERMINAL_STATUSES.includes(status as (typeof TERMINAL_STATUSES)[number]);
}

export interface PollTransactionOptions {
  intervalMs?: number;
  maxAttempts?: number;
  signal?: AbortSignal;
}

export interface ProcessPaymentOptions {
  wait?: boolean;
}

export const paymentApi = {
  processPayment: async (
    data: PaymentPayload,
    options: ProcessPaymentOptions = { wait: true },
  ) => {
    const wait = options.wait !== false;
    const response = await apiClient.post('/payments', data, {
      params: wait ? { wait: '1' } : undefined,
      timeout: wait ? 20000 : 8000,
    });
    return response.data;
  },
  getTransactions: async () => {
    const response = await apiClient.get('/transactions');
    return response.data;
  },
  getTransactionBySisId: async (sisid: string) => {
    const response = await apiClient.get(`/transactions/${sisid}`);
    return response.data;
  },
  getSystemStatus: async (): Promise<{ success: boolean } & SystemStatus> => {
    const response = await apiClient.get('/system/status', { timeout: 5000 });
    return response.data;
  },
  pollTransaction: async (
    sisid: string,
    onUpdate: (txn: Transaction) => void,
    options: PollTransactionOptions = {},
  ): Promise<Transaction> => {
    const { intervalMs = 2000, maxAttempts = 30, signal } = options;
    let attempts = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let inFlight = false;

    const clearScheduled = () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const isAborted = () => signal?.aborted === true;

    return new Promise((resolve, reject) => {
      const finish = (fn: () => void) => {
        clearScheduled();
        signal?.removeEventListener('abort', onAbort);
        fn();
      };

      const onAbort = () => {
        finish(() => reject(new DOMException('Polling aborted', 'AbortError')));
      };

      signal?.addEventListener('abort', onAbort, { once: true });

      const scheduleNext = () => {
        const fastPhase = attempts < 6;
        const delay = fastPhase
          ? 800
          : Math.min(intervalMs * Math.pow(1.2, attempts - 6), 4000);
        timeoutId = setTimeout(() => {
          void poll();
        }, delay);
      };

      const poll = async () => {
        if (isAborted()) {
          finish(() => reject(new DOMException('Polling aborted', 'AbortError')));
          return;
        }
        if (inFlight) return;
        inFlight = true;
        try {
          const data = await paymentApi.getTransactionBySisId(sisid);
          if (isAborted()) {
            finish(() => reject(new DOMException('Polling aborted', 'AbortError')));
            return;
          }

          const txn = data.transaction as Transaction;
          onUpdate(txn);

          if (isTerminalStatus(txn.status)) {
            finish(() => resolve(txn));
            return;
          }

          attempts++;
          if (attempts >= maxAttempts) {
            finish(() => reject(new Error('Polling timed out')));
            return;
          }

          scheduleNext();
        } catch (err) {
          if (!isAborted()) {
            finish(() => reject(err));
          }
        } finally {
          inFlight = false;
        }
      };

      void poll();
    });
  },
  runReconciliation: async (data: unknown) => {
    const response = await apiClient.post('/reconciliation', data);
    return response.data;
  },
  runLiveReconciliation: async () => {
    const response = await apiClient.post('/reconciliation/run');
    return response.data;
  },
  getReconciliationResult: async (jobId: string) => {
    const response = await apiClient.get(`/reconciliation/${jobId}`);
    return response.data;
  },
};
