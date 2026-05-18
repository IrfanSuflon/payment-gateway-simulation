import React from 'react';
import { X, CreditCard, Wallet } from 'lucide-react';
import { Transaction } from '../api/paymentApi';

interface TransactionDetailPanelProps {
  transaction: Transaction;
  onClose: () => void;
}

const TransactionDetailPanel: React.FC<TransactionDetailPanelProps> = ({
  transaction,
  onClose,
}) => {
  const rows = [
    { label: 'UPI Transaction ID', value: transaction.upiTransactionId },
    { label: 'Reference (SISID)', value: transaction.sisid },
    { label: 'Amount', value: `${transaction.amount} ${transaction.currency}` },
    { label: 'Type', value: transaction.txnType },
    {
      label: 'Payment details',
      value:
        transaction.txnType === 'CARD'
          ? `**** ${transaction.cardNumberLast4}`
          : transaction.upiId || '—',
    },
    { label: 'Status', value: transaction.status },
    { label: 'Attempts', value: String(transaction.attempts) },
    { label: 'Processor ref', value: transaction.processorRef || '—' },
    { label: 'Job ID', value: transaction.jobId || '—' },
    { label: 'Created', value: new Date(transaction.createdAt).toLocaleString() },
  ];

  if (transaction.lastError) {
    rows.push({ label: 'Last error', value: transaction.lastError });
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          {transaction.txnType === 'CARD' ? (
            <CreditCard size={20} className="text-primary-600" />
          ) : (
            <Wallet size={20} className="text-primary-600" />
          )}
          Transaction Detail
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-slate-200 text-slate-500"
        >
          <X size={20} />
        </button>
      </div>
      <dl className="p-4 space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col sm:flex-row sm:gap-4">
            <dt className="text-xs font-semibold text-slate-400 uppercase sm:w-40 shrink-0">
              {row.label}
            </dt>
            <dd className="text-sm font-mono text-slate-800 break-all">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default TransactionDetailPanel;
