import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  Ticket,
  ArrowLeft,
} from 'lucide-react';
import { Transaction } from '../api/paymentApi';

type UiStatus = 'pending' | 'processing' | 'success' | 'failed' | 'error';

interface PaymentResultSlideProps {
  status: UiStatus;
  transaction: Transaction | null;
  onDetail: () => void;
  onTicketRaise: () => void;
  onBack: () => void;
  errorMessage?: string;
}

const PaymentResultSlide: React.FC<PaymentResultSlideProps> = ({
  status,
  transaction,
  onDetail,
  onTicketRaise,
  onBack,
  errorMessage,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);
  const isInProgress = status === 'pending' || status === 'processing';
  const isTerminal = status === 'success' || status === 'failed';
  const isFailed = status === 'failed' || status === 'error';

  useEffect(() => {
    if (!isInProgress) return;
    setElapsedSec(0);
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [isInProgress, transaction?.sisid]);

  const showSlowHint =
    isInProgress &&
    elapsedSec >= 10 &&
    Boolean(transaction?.jobId) &&
    transaction?.status === 'PENDING';

  const processingSubtitle =
    status === 'processing' && (transaction?.attempts ?? 0) > 0
      ? `Retry attempt ${transaction?.attempts} — verifying with processor`
      : 'Confirming with payment network…';

  const config = {
    pending: {
      icon: <Loader2 className="text-white animate-spin" size={56} />,
      title: 'Completing your payment',
      subtitle: processingSubtitle,
      headerClass: 'bg-primary-600',
    },
    processing: {
      icon: <Loader2 className="text-white animate-spin" size={56} />,
      title: 'Completing your payment',
      subtitle: processingSubtitle,
      headerClass: 'bg-primary-600',
    },
    success: {
      icon: <CheckCircle2 className="text-white" size={56} />,
      title: 'Payment Successful',
      subtitle: 'Your transaction was completed',
      headerClass: 'bg-emerald-600',
    },
    failed: {
      icon: <XCircle className="text-white" size={56} />,
      title: 'Payment Failed',
      subtitle: transaction?.lastError || 'Maximum retries reached',
      headerClass: 'bg-rose-600',
    },
    error: {
      icon: <XCircle className="text-white" size={56} />,
      title: 'Error',
      subtitle: errorMessage || 'Something went wrong',
      headerClass: 'bg-rose-600',
    },
  };

  const active = config[status] || config.error;

  return (
    <div className="bg-white overflow-hidden">
      <div className={`${active.headerClass} px-6 py-8 text-white text-center`}>
        <div className="flex justify-center mb-3">{active.icon}</div>
        <h2 className="text-2xl font-bold">{active.title}</h2>
        <p className="text-white/90 text-sm mt-1 max-w-xs mx-auto">{active.subtitle}</p>
        {isInProgress && (
          <p className="text-white/70 text-xs mt-2 tabular-nums">{elapsedSec}s</p>
        )}
      </div>

      <div className="p-6 space-y-4">
        {showSlowHint && (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Taking longer than usual — your payment is still being processed.
          </p>
        )}

        {errorMessage && isInProgress && (
          <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            {errorMessage}
          </p>
        )}

        {transaction && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-400 uppercase">UPI Txn ID</p>
              <p className="font-mono font-semibold text-slate-800 mt-1">
                {transaction.upiTransactionId}
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-400 uppercase">Amount</p>
              <p className="font-bold text-slate-800 mt-1">
                {transaction.amount} {transaction.currency}
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-400 uppercase">Method</p>
              <p className="font-medium text-slate-800 mt-1">{transaction.txnType}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-400 uppercase">Status</p>
              <p className="font-medium text-slate-800 mt-1">{transaction.status}</p>
            </div>
          </div>
        )}

        {isTerminal && transaction && (
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onDetail}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileText size={18} />
              Detail
            </button>
            {isFailed && (
              <button
                type="button"
                onClick={onTicketRaise}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700"
              >
                <Ticket size={18} />
                Ticket Raise
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onBack}
          className="w-full flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-700 pt-2"
        >
          <ArrowLeft size={16} />
          {isTerminal ? 'New payment' : 'Cancel'}
        </button>
      </div>
    </div>
  );
};

export default PaymentResultSlide;
