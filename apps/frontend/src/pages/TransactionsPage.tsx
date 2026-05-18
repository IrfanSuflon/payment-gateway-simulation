import React, { useEffect, useState } from 'react';
import TransactionHistory from '../components/TransactionHistory';
import TransactionDetailPanel from '../components/TransactionDetailPanel';
import { paymentApi, Transaction } from '../api/paymentApi';

const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await paymentApi.getTransactions();
        if (!cancelled) setTransactions(data.transactions);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      {loading ? (
        <p className="text-center text-slate-500 py-12">Loading transactions…</p>
      ) : (
        <TransactionHistory
          transactions={transactions}
          onSelect={(txn) => setSelected(txn)}
        />
      )}
      {selected && (
        <TransactionDetailPanel
          transaction={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

export default TransactionsPage;
