import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { paymentApi, Transaction, PaymentPayload } from '../api/paymentApi';

type UiStatus = 'pending' | 'processing' | 'success' | 'failed' | 'error';

interface PaymentContextValue {
  lastTransaction: Transaction | null;
  currentStatus: UiStatus | null;
  errorMessage: string | null;
  paymentLoading: boolean;
  processPayment: (data: PaymentPayload) => Promise<void>;
  clearPayment: () => void;
}

const PaymentContext = createContext<PaymentContextValue | null>(null);

function mapTxnStatusToUi(status: Transaction['status']): UiStatus {
  switch (status) {
    case 'PENDING':
      return 'pending';
    case 'PROCESSING':
      return 'processing';
    case 'SUCCESS':
      return 'success';
    case 'FAILED':
      return 'failed';
    default:
      return 'pending';
  }
}

function isNonTerminal(status: Transaction['status']): boolean {
  return status === 'PENDING' || status === 'PROCESSING';
}

function isTerminalTxn(txn: Transaction): boolean {
  return txn.status === 'SUCCESS' || txn.status === 'FAILED';
}

export const PaymentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [currentStatus, setCurrentStatus] = useState<UiStatus | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const pollAbortRef = useRef<AbortController | null>(null);

  const stopPolling = useCallback(() => {
    pollAbortRef.current?.abort();
    pollAbortRef.current = null;
  }, []);

  const clearPayment = useCallback(() => {
    stopPolling();
    setLastTransaction(null);
    setCurrentStatus(null);
    setErrorMessage(null);
  }, [stopPolling]);

  const processPayment = useCallback(
    async (formData: PaymentPayload) => {
      stopPolling();
      setPaymentLoading(true);
      setCurrentStatus('pending');
      setLastTransaction(null);
      setErrorMessage(null);

      try {
        const result = await paymentApi.processPayment(formData);

        if (!result.success) {
          setCurrentStatus('error');
          setErrorMessage(result.message);
          return;
        }

        const txn = result.transaction as Transaction;
        setLastTransaction(txn);
        setCurrentStatus(mapTxnStatusToUi(txn.status));

        if (isTerminalTxn(txn)) {
          stopPolling();
        }
      } catch (error: unknown) {
        setCurrentStatus('error');
        const err = error as {
          response?: { data?: { message?: string }; status?: number };
          message?: string;
        };
        const apiMessage = err.response?.data?.message;
        const isQueueDown = err.response?.status === 503;
        setErrorMessage(
          isQueueDown
            ? `${apiMessage} Start Redis or payments will run inline when queue is down.`
            : apiMessage || err.message || 'Server connection failed',
        );
      } finally {
        setPaymentLoading(false);
      }
    },
    [stopPolling],
  );

  useEffect(() => {
    const sisid = lastTransaction?.sisid;
    const status = lastTransaction?.status;

    if (!sisid || !status || !isNonTerminal(status)) {
      stopPolling();
      return;
    }

    stopPolling();
    const controller = new AbortController();
    pollAbortRef.current = controller;

    paymentApi
      .pollTransaction(
        sisid,
        (updated) => {
          setLastTransaction(updated);
          setCurrentStatus(mapTxnStatusToUi(updated.status));
        },
        { signal: controller.signal },
      )
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message =
          err instanceof Error ? err.message : 'Could not refresh payment status';
        if (message === 'Polling timed out') {
          setErrorMessage(
            'Payment is still processing. Check Transactions or ensure the worker is running.',
          );
        }
      });

    return () => {
      controller.abort();
      if (pollAbortRef.current === controller) {
        pollAbortRef.current = null;
      }
    };
  }, [lastTransaction?.sisid, stopPolling]);

  return (
    <PaymentContext.Provider
      value={{
        lastTransaction,
        currentStatus,
        errorMessage,
        paymentLoading,
        processPayment,
        clearPayment,
      }}
    >
      {children}
    </PaymentContext.Provider>
  );
};

export const usePayment = () => {
  const ctx = useContext(PaymentContext);
  if (!ctx) throw new Error('usePayment must be used within PaymentProvider');
  return ctx;
};
