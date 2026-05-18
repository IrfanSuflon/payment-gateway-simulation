import React from 'react';
import { History } from 'lucide-react';
import { Transaction } from '../api/paymentApi';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelect?: (txn: Transaction) => void;
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  onSelect,
}) => {
  return (
    <div className="card">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <History className="text-primary-600" />
          Last 10 Transactions
        </h2>
       
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                UPI Txn ID
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                Ref
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                Amount
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                Type
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                Details
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                Status
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase text-center">
                Attempts
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                  No transactions yet. Pay with Scan or Card to get started.
                </td>
              </tr>
            ) : (
              transactions.map((txn) => (
                <tr
                  key={txn.id}
                  onClick={() => onSelect?.(txn)}
                  className={`hover:bg-slate-50/50 transition-colors ${
                    onSelect ? 'cursor-pointer' : ''
                  }`}
                >
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-primary-700">
                    {txn.upiTransactionId}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">
                    {txn.sisid.slice(0, 8)}…
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-700 text-sm">
                    {txn.amount} {txn.currency}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{txn.txnType}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {txn.txnType === 'CARD'
                      ? `**** ${txn.cardNumberLast4}`
                      : txn.upiId || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        txn.status === 'SUCCESS'
                          ? 'badge-success'
                          : txn.status === 'FAILED'
                            ? 'badge-failed'
                            : txn.status === 'PROCESSING'
                              ? 'badge-processing'
                              : 'badge-pending'
                      }`}
                    >
                      {txn.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-sm text-slate-500">
                    {txn.attempts}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionHistory;
