import React, { useState } from 'react';
import { CreditCard, QrCode } from 'lucide-react';
import { PaymentPayload } from '../api/paymentApi';
import ScanPayment from './ScanPayment';
import CardPayment from './CardPayment';

interface PaymentHubProps {
  onSubmit: (data: PaymentPayload) => void;
  loading: boolean;
}

type PayMode = 'scan' | 'card';

const PaymentHub: React.FC<PaymentHubProps> = ({ onSubmit, loading }) => {
  const [mode, setMode] = useState<PayMode>('scan');

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold mb-4">Pay</h2>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          type="button"
          onClick={() => setMode('scan')}
          className={`flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all ${
            mode === 'scan'
              ? 'border-primary-600 bg-primary-50 text-primary-700'
              : 'border-slate-100 bg-slate-50 text-slate-600'
          }`}
        >
          <QrCode size={28} />
          <span className="font-semibold text-sm">Scan</span>
          <span className="text-xs opacity-70">UPI QR</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('card')}
          className={`flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all ${
            mode === 'card'
              ? 'border-primary-600 bg-primary-50 text-primary-700'
              : 'border-slate-100 bg-slate-50 text-slate-600'
          }`}
        >
          <CreditCard size={28} />
          <span className="font-semibold text-sm">Card</span>
          <span className="text-xs opacity-70">Debit / Credit</span>
        </button>
      </div>

      {mode === 'scan' ? (
        <ScanPayment onSubmit={onSubmit} loading={loading} />
      ) : (
        <CardPayment onSubmit={onSubmit} loading={loading} />
      )}
    </div>
  );
};

export default PaymentHub;
