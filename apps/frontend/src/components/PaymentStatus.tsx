import React from 'react';
import { CheckCircle2, XCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';

type UiStatus = 'pending' | 'processing' | 'success' | 'failed' | 'error' | null;

interface PaymentStatusProps {
  status: UiStatus;
  transaction: any;
}

const PaymentStatus: React.FC<PaymentStatusProps> = ({ status, transaction }) => {
  if (!status) return null;

  const config: Record<string, {
    icon: React.ReactNode;
    title: string;
    desc: string;
    bgColor: string;
    borderColor: string;
  }> = {
    pending: {
      icon: <Clock className="text-amber-500 animate-pulse" size={48} />,
      title: 'Payment Pending',
      desc: 'Payment accepted and queued. Waiting for worker to pick up...',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
    },
    processing: {
      icon: <Loader2 className="text-blue-500 animate-spin" size={48} />,
      title: 'Processing Payment',
      desc: `Retry attempt ${transaction?.attempts ?? 0} — exponential backoff active (1s, 2s, 4s).`,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    },
    success: {
      icon: <CheckCircle2 className="text-emerald-500" size={48} />,
      title: 'Payment Successful',
      desc: transaction?.duplicate
        ? 'Duplicate detected. Existing transaction returned.'
        : `Processed in ${transaction?.attempts ?? 0} attempt(s).`,
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
    },
    failed: {
      icon: <XCircle className="text-rose-500" size={48} />,
      title: 'Payment Failed',
      desc:
        transaction?.lastError ||
        'Maximum retries reached. The payment processor is currently unavailable.',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-200',
    },
    error: {
      icon: <AlertCircle className="text-rose-600" size={48} />,
      title: 'Error',
      desc: transaction?.message || 'An unexpected error occurred.',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-200',
    },
  };

  const active = config[status] || config.error;

  return (
    <div className={`card p-6 border-2 ${active.borderColor} ${active.bgColor} transition-all duration-500`}>
      <div className="flex flex-col items-center text-center py-4">
        {active.icon}
        <h3 className="text-xl font-bold mt-4 text-slate-800">{active.title}</h3>
        <p className="text-slate-600 mt-2 max-w-sm">{active.desc}</p>

        {transaction?.sisid && (
          <div className="mt-6 pt-6 border-t border-slate-200 w-full text-left space-y-2">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Transaction ID (sisid)
              </p>
              <p className="text-sm font-mono text-slate-700 mt-1 truncate">{transaction.sisid}</p>
            </div>
            {transaction?.status && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</p>
                <p className="text-sm font-medium text-slate-700 mt-1">{transaction.status}</p>
              </div>
            )}
            {transaction?.processorRef && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Processor Ref
                </p>
                <p className="text-sm font-mono text-slate-700 mt-1 truncate">
                  {transaction.processorRef}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentStatus;
