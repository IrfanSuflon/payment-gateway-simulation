import React, { useState } from 'react';
import { Ticket, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { ticketApi } from '../api/ticketApi';
import { Transaction } from '../api/paymentApi';

interface TicketRaiseFormProps {
  transaction: Transaction;
  onClose: () => void;
  onSuccess?: () => void;
}

const TicketRaiseForm: React.FC<TicketRaiseFormProps> = ({
  transaction,
  onClose,
  onSuccess,
}) => {
  const [subject, setSubject] = useState(`Failed payment — ${transaction.upiTransactionId}`);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [ticketRef, setTicketRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await ticketApi.createTicket({
        transactionSisid: transaction.sisid,
        subject: subject.trim(),
        description: description.trim() || undefined,
      });
      setTicketRef(data.ticket.ticketRef);
      onSuccess?.();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to raise ticket';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (ticketRef) {
    return (
      <div className="card p-6 text-center">
        <CheckCircle2 className="mx-auto text-emerald-500 mb-3" size={48} />
        <h3 className="text-lg font-bold text-slate-800">Ticket Raised</h3>
        <p className="text-sm text-slate-600 mt-2">
          Reference: <span className="font-mono font-bold">{ticketRef}</span>
        </p>
        <p className="text-xs text-slate-400 mt-4">Our team will review your failed payment.</p>
        <button type="button" onClick={onClose} className="btn-primary mt-6 w-full">
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <button
        type="button"
        onClick={onClose}
        className="flex items-center gap-1 text-sm text-slate-500 mb-4 hover:text-slate-700"
      >
        <ArrowLeft size={16} /> Back
      </button>
      <h3 className="text-lg font-bold flex items-center gap-2 mb-1">
        <Ticket className="text-rose-600" />
        Raise Support Ticket
      </h3>
      <p className="text-sm text-slate-500 mb-4">
        For failed transaction {transaction.upiTransactionId}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field min-h-[100px]"
            placeholder="Describe the issue…"
          />
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full bg-rose-600 hover:bg-rose-700">
          {loading ? 'Submitting…' : 'Submit Ticket'}
        </button>
      </form>
    </div>
  );
};

export default TicketRaiseForm;
