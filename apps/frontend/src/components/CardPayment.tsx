import React, { useState } from 'react';
import { CreditCard, Send } from 'lucide-react';
import { PaymentPayload } from '../api/paymentApi';

interface CardPaymentProps {
  onSubmit: (data: PaymentPayload) => void;
  loading: boolean;
}

const CardPayment: React.FC<CardPaymentProps> = ({ onSubmit, loading }) => {
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [cardNumber, setCardNumber] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCard = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const cardDigits = cardNumber.replace(/\s/g, '');
    if (!amount || Number(amount) <= 0) newErrors.amount = 'Invalid amount';
    if (cardDigits.length < 12) newErrors.cardNumber = 'Card must be at least 12 digits';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      amount: Number(amount),
      currency,
      txnType: 'CARD',
      cardNumber: cardNumber.replace(/\s/g, ''),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`input-field ${errors.amount ? 'border-rose-500' : ''}`}
            placeholder="1000"
          />
          {errors.amount && <p className="text-rose-500 text-xs mt-1">{errors.amount}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="input-field"
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Card Number</label>
        <div className="relative">
          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCard(e.target.value))}
            className={`input-field pl-10 ${errors.cardNumber ? 'border-rose-500' : ''}`}
            placeholder="4111 1111 1111 1111"
          />
        </div>
        {errors.cardNumber && <p className="text-rose-500 text-xs mt-1">{errors.cardNumber}</p>}
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Processing...
          </div>
        ) : (
          <>
            <Send size={18} />
            Pay with Card
          </>
        )}
      </button>
    </form>
  );
};

export default CardPayment;
