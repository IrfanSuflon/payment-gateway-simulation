import React from 'react';
import PaymentHub from '../components/PaymentHub';
import PaymentModal from '../components/PaymentModal';
import { usePayment } from '../context/PaymentContext';

const HomePage: React.FC = () => {
  const { processPayment, paymentLoading } = usePayment();

  return (
    <>
      <div className="max-w-lg mx-auto">
        <PaymentHub onSubmit={processPayment} loading={paymentLoading} />
      </div>
      <PaymentModal />
    </>
  );
};

export default HomePage;
