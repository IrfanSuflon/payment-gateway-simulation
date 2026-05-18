import React, { useState } from 'react';
import { CreditCard, Wallet, Send } from 'lucide-react';

interface PaymentFormProps {
  onSubmit: (data: any) => void;
  loading: boolean;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'INR',
    txnType: 'CARD',
    cardNumber: '',
    upiId: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.amount || Number(formData.amount) <= 0) newErrors.amount = "Invalid amount";
    const cardDigits = formData.cardNumber.replace(/\s/g, '');
    if (formData.txnType === 'CARD' && cardDigits.length < 12) newErrors.cardNumber = "Card must be at least 12 digits";
    if (formData.txnType === 'UPI' && !formData.upiId.includes('@')) newErrors.upiId = "Invalid UPI ID";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...formData,
        amount: Number(formData.amount),
        cardNumber: formData.cardNumber.replace(/\s/g, ''),
        upiId: formData.upiId.trim() || undefined,
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <CreditCard className="text-primary-600" />
        Initiate Payment
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              className={`input-field ${errors.amount ? 'border-rose-500' : ''}`}
              placeholder="500"
            />
            {errors.amount && <p className="text-rose-500 text-xs mt-1">{errors.amount}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
            <select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className="input-field"
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, txnType: 'CARD' }))}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all ${
                formData.txnType === 'CARD' 
                ? 'border-primary-600 bg-primary-50 text-primary-600' 
                : 'border-slate-100 bg-slate-50 text-slate-600'
              }`}
            >
              <CreditCard size={18} /> Card
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, txnType: 'UPI' }))}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all ${
                formData.txnType === 'UPI' 
                ? 'border-primary-600 bg-primary-50 text-primary-600' 
                : 'border-slate-100 bg-slate-50 text-slate-600'
              }`}
            >
              <Wallet size={18} /> UPI
            </button>
          </div>
        </div>

        {formData.txnType === 'CARD' ? (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Card Number</label>
            <input
              type="text"
              name="cardNumber"
              value={formData.cardNumber}
              onChange={handleChange}
              className={`input-field ${errors.cardNumber ? 'border-rose-500' : ''}`}
              placeholder="4111 1111 1111 1111"
            />
            {errors.cardNumber && <p className="text-rose-500 text-xs mt-1">{errors.cardNumber}</p>}
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">UPI ID</label>
            <input
              type="text"
              name="upiId"
              value={formData.upiId}
              onChange={handleChange}
              className={`input-field ${errors.upiId ? 'border-rose-500' : ''}`}
              placeholder="user@upi"
            />
            {errors.upiId && <p className="text-rose-500 text-xs mt-1">{errors.upiId}</p>}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full mt-4"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing...
            </div>
          ) : (
            <>
              <Send size={18} />
              Pay Now
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default PaymentForm;
