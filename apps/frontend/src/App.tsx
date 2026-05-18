import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PaymentProvider } from './context/PaymentContext';
import DashboardLayout from './layouts/DashboardLayout';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import TransactionsPage from './pages/TransactionsPage';

const ProtectedRoutes: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <PaymentProvider>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<HomePage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          {/* <Route path="stability" element={<StabilityPage />} /> */}
          {/* <Route path="reconciliation" element={<ReconciliationPage />} /> */}
        </Route>
        <Route path="payment/result" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PaymentProvider>
  );
};

const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <ProtectedRoutes />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
