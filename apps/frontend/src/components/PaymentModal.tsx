import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { usePayment } from '../context/PaymentContext';
import PaymentResultSlide from './PaymentResultSlide';
import TransactionDetailPanel from './TransactionDetailPanel';
import TicketRaiseForm from './TicketRaiseForm';

const PaymentModal: React.FC = () => {
  const {
    lastTransaction,
    currentStatus,
    errorMessage,
    clearPayment,
  } = usePayment();

  const [view, setView] = useState<'result' | 'detail' | 'ticket'>('result');

  useEffect(() => {
    if (!currentStatus) setView('result');
  }, [currentStatus]);

  useEffect(() => {
    if (!currentStatus) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [currentStatus]);

  if (!currentStatus) return null;

  const isInProgress =
    currentStatus === 'pending' || currentStatus === 'processing';
  const canDismiss = !isInProgress;

  const handleClose = () => {
    clearPayment();
    setView('result');
  };

  const handleBackdropClick = () => {
    if (canDismiss) handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        aria-label="Close payment dialog"
        onClick={handleBackdropClick}
        disabled={!canDismiss}
      />

      <div className="relative w-full max-w-md max-h-[min(90vh,640px)] overflow-y-auto rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {canDismiss && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/20 text-white hover:bg-black/30 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        )}

        {view === 'detail' && lastTransaction ? (
          <TransactionDetailPanel
            transaction={lastTransaction}
            onClose={() => setView('result')}
          />
        ) : view === 'ticket' && lastTransaction ? (
          <TicketRaiseForm
            transaction={lastTransaction}
            onClose={() => setView('result')}
          />
        ) : (
          <PaymentResultSlide
            status={currentStatus}
            transaction={lastTransaction}
            errorMessage={errorMessage || undefined}
            onDetail={() => setView('detail')}
            onTicketRaise={() => setView('ticket')}
            onBack={handleClose}
          />
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
